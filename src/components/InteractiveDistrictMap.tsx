import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

// District boundaries (64 districts, MultiPolygon) are fetched at runtime from
// the public bayeziddev/Bangladesh-geocode repository:
// https://github.com/bayeziddev/Bangladesh-geocode/blob/main/geojson/districts.geojson.txt
const DISTRICTS_GEOJSON_URL =
  'https://raw.githubusercontent.com/bayeziddev/Bangladesh-geocode/main/geojson/districts.geojson.txt';

const LON_MIN = 88.0;
const LON_MAX = 92.7;
const LAT_MIN = 20.6;
const LAT_MAX = 26.7;
const MAP_WIDTH = 460;
const MAP_HEIGHT = 560;

// GeoJSON district names may use older spellings than the site locations API.
const DISTRICT_ALIASES: Record<string, string> = {
  Chittagong: 'Chattogram',
  Chattogram: 'Chittagong',
  Barisal: 'Barishal',
  Barishal: 'Barisal',
  Comilla: 'Cumilla',
  Cumilla: 'Comilla',
  Jessore: 'Jashore',
  Jashore: 'Jessore',
  Bogra: 'Bogura',
  Bogura: 'Bogra',
  'Cox\'s Bazar': 'Coxs Bazar',
  'Chapainawabganj': 'Chapai Nawabganj',
  'Chapai Nawabganj': 'Chapainawabganj',
  'Netrokona': 'Netrakona',
  'Netrakona': 'Netrokona',
  'Jhalokati': 'Jhalokathi',
  'Jhalokathi': 'Jhalokati',
  'Panchagarh': 'Panchagar',
  'Maulvibazar': 'Moulvibazar',
  'Moulvibazar': 'Maulvibazar',
};

const DIVISION_BN: Record<string, string> = {
  Dhaka: 'ঢাকা',
  Chattogram: 'চট্টগ্রাম',
  Chittagong: 'চট্টগ্রাম',
  Rajshahi: 'রাজশাহী',
  Khulna: 'খুলনা',
  Barishal: 'বরিশাল',
  Barisal: 'বরিশাল',
  Sylhet: 'সিলেট',
  Rangpur: 'রংপুর',
  Mymensingh: 'ময়মনসিংহ',
};

type Position = number[];

interface GeoJsonFeature {
  properties?: Record<string, unknown> | null;
  geometry?: {
    type?: string;
    coordinates?: unknown;
  } | null;
}

interface DistrictShape {
  name: string;
  division: string;
  d: string;
}

interface LocationRecord {
  id?: string;
  name_bn?: string;
  name_en?: string;
  path_en?: string;
  path_bn?: string;
}

interface Upazila {
  id: string;
  nameEn: string;
  nameBn: string;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * MAP_WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * MAP_HEIGHT;
  return [x, y];
}

function ringToPath(ring: Position[]): string {
  if (ring.length < 3) return '';
  // Keep roughly 140 points per ring so the SVG stays fast to render.
  const step = Math.max(1, Math.floor(ring.length / 140));
  const points: string[] = [];
  for (let i = 0; i < ring.length; i += step) {
    const [lon, lat] = ring[i];
    if (typeof lon !== 'number' || typeof lat !== 'number') continue;
    const [x, y] = project(lon, lat);
    points.push(`${points.length === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.length > 2 ? `${points.join(' ')} Z` : '';
}

function featureToDistrict(feature: GeoJsonFeature): DistrictShape | null {
  const props = feature.properties ?? {};
  const name =
    asString(props.ADM2_EN) || asString(props.name_en) || asString(props.NAME_2) || asString(props.name);
  const division =
    asString(props.ADM1_EN) || asString(props.division_en) || asString(props.NAME_1) || asString(props.division);
  const geometry = feature.geometry;
  if (!name || !geometry) return null;

  const polygons: Position[][][] =
    geometry.type === 'MultiPolygon'
      ? (geometry.coordinates as Position[][][])
      : geometry.type === 'Polygon'
        ? [geometry.coordinates as Position[][]]
        : [];

  const d = polygons
    .flatMap((polygon) => polygon.map((ring) => ringToPath(ring)))
    .filter(Boolean)
    .join(' ');

  return d ? { name, division, d } : null;
}

export function InteractiveDistrictMap() {
  const { pick } = useLanguage();
  const [districts, setDistricts] = useState<DistrictShape[]>([]);
  const [mapStatus, setMapStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedName, setSelectedName] = useState('Tangail');
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [districtBn, setDistrictBn] = useState('');
  const [apiDivision, setApiDivision] = useState('');
  const [upazilas, setUpazilas] = useState<Upazila[]>([]);
  const [infoStatus, setInfoStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    setMapStatus('loading');
    fetch(DISTRICTS_GEOJSON_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`GeoJSON request failed: ${response.status}`);
        return response.json() as Promise<{ features?: GeoJsonFeature[] }>;
      })
      .then((data) => {
        if (cancelled) return;
        const shapes = (data.features ?? [])
          .map(featureToDistrict)
          .filter((shape): shape is DistrictShape => shape !== null);
        if (shapes.length === 0) throw new Error('No district polygons found');
        setDistricts(shapes);
        setMapStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setMapStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    let cancelled = false;
    setInfoStatus('loading');
    setDistrictBn('');
    setApiDivision('');
    setUpazilas([]);

    const candidates = [selectedName, DISTRICT_ALIASES[selectedName]].filter(
      (value, index, list): value is string => Boolean(value) && list.indexOf(value) === index,
    );

    async function loadDistrictInfo() {
      let record: LocationRecord | null = null;
      let fallback: LocationRecord | null = null;
      for (const candidate of candidates) {
        const response = await fetch(
          `/api/locations/search?q=${encodeURIComponent(candidate)}&level=district`,
        );
        if (!response.ok) continue;
        const data = (await response.json()) as {
          hits?: Array<{ record?: LocationRecord }>;
        };
        const records = (data.hits ?? [])
          .map((hit) => hit.record)
          .filter((item): item is LocationRecord => Boolean(item?.id));
        if (!fallback && records.length > 0) fallback = records[0];
        const exact = records.find(
          (item) => item.name_en?.toLowerCase() === candidate.toLowerCase(),
        );
        if (exact) {
          record = exact;
          break;
        }
      }
      record = record ?? fallback;
      if (!record?.id) throw new Error('District not found in locations API');

      const childrenResponse = await fetch(
        `/api/locations/children?level=upazila&parentId=${encodeURIComponent(record.id)}&pageSize=100`,
      );
      if (!childrenResponse.ok) throw new Error('Upazila request failed');
      const childrenData = (await childrenResponse.json()) as {
        items?: LocationRecord[];
      };
      if (cancelled) return;
      setDistrictBn(record.name_bn ?? '');
      setApiDivision(record.path_en?.split('->')[1]?.trim() ?? '');
      setUpazilas(
        (childrenData.items ?? []).map((item, index) => ({
          id: item.id ?? `${selectedName}-${index}`,
          nameEn: item.name_en ?? '',
          nameBn: item.name_bn ?? '',
        })),
      );
      setInfoStatus('ready');
    }

    loadDistrictInfo().catch(() => {
      if (!cancelled) setInfoStatus('error');
    });
    return () => {
      cancelled = true;
    };
  }, [selectedName]);

  const selectedDistrict = useMemo(
    () => districts.find((district) => district.name === selectedName),
    [districts, selectedName],
  );
  const division = selectedDistrict?.division || apiDivision;
  const divisionBn = DIVISION_BN[division] ?? '';

  return (
    <section className="relative bg-[#061428] py-14 sm:py-20" aria-label="Interactive Bangladesh Map">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">
            {pick({ bn: '৬৪ জেলা · এক মানচিত্র', en: '64 districts · one map' })}
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
            {pick({
              bn: 'ইন্টারঅ্যাক্টিভ বাংলাদেশ মানচিত্র',
              en: 'Interactive Bangladesh Map',
            })}
          </h2>
          <p className="mt-2 text-base font-semibold text-cyan-200">
            {pick({
              bn: 'Interactive Bangladesh Map',
              en: 'ইন্টারঅ্যাক্টিভ বাংলাদেশ মানচিত্র',
            })}
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            {pick({
              bn: 'মানচিত্রে যেকোনো জেলায় ক্লিক করুন — পাশের প্যানেলে সেই জেলার বিভাগ ও উপজেলাগুলো দেখুন।',
              en: 'Click any district on the map to see its division and upazilas in the panel beside it.',
            })}
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="rounded-3xl border border-white/10 bg-[#071B2E]/80 p-4 shadow-2xl shadow-black/30 sm:p-5">
            {mapStatus === 'loading' && (
              <div className="flex min-h-[420px] items-center justify-center text-center">
                <p className="animate-pulse text-sm font-semibold text-cyan-200">
                  {pick({ bn: 'জেলার মানচিত্র লোড হচ্ছে…', en: 'Loading the district map…' })}
                </p>
              </div>
            )}
            {mapStatus === 'error' && (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 text-center">
                <p className="max-w-sm text-sm leading-6 text-slate-300">
                  {pick({
                    bn: 'মানচিত্রটি এখন লোড করা যাচ্ছে না। আবার চেষ্টা করুন।',
                    en: 'The map could not be loaded right now. Please try again.',
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-400"
                >
                  {pick({ bn: 'আবার চেষ্টা করুন', en: 'Retry' })}
                </button>
              </div>
            )}
            {mapStatus === 'ready' && (
              <svg
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                className="mx-auto h-auto w-full max-w-[520px]"
                role="group"
                aria-label={pick({
                  bn: 'বাংলাদেশের ৬৪ জেলার মানচিত্র',
                  en: 'Map of the 64 districts of Bangladesh',
                })}
              >
                {districts.map((district) => {
                  const isSelected = district.name === selectedName;
                  const isHovered = district.name === hoveredName;
                  return (
                    <path
                      key={district.name}
                      d={district.d}
                      fill={isSelected ? '#F42A41' : isHovered ? '#0E7A5F' : '#0B3D2E'}
                      stroke={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.35)'}
                      strokeWidth={isSelected ? 1.5 : 0.7}
                      strokeLinejoin="round"
                      tabIndex={0}
                      role="button"
                      aria-label={district.name}
                      aria-pressed={isSelected}
                      style={{ cursor: 'pointer', outline: 'none', transition: 'fill 150ms ease' }}
                      onClick={() => setSelectedName(district.name)}
                      onMouseEnter={() => setHoveredName(district.name)}
                      onMouseLeave={() => setHoveredName(null)}
                      onFocus={() => setHoveredName(district.name)}
                      onBlur={() => setHoveredName(null)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setSelectedName(district.name);
                        }
                      }}
                    >
                      <title>{district.name}</title>
                    </path>
                  );
                })}
              </svg>
            )}
            <p className="mt-3 text-center text-[11px] leading-5 text-slate-400">
              {pick({ bn: 'জেলার সীমানার তথ্য: ', en: 'District boundaries: ' })}
              <a
                href="https://github.com/bayeziddev/Bangladesh-geocode"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-cyan-300 underline-offset-2 hover:underline"
              >
                bayeziddev/Bangladesh-geocode
              </a>
            </p>
          </div>

          <aside className="rounded-3xl border border-white/10 bg-[#071B2E]/80 p-6 shadow-2xl shadow-black/30 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
              {pick({ bn: 'নির্বাচিত জেলা', en: 'Selected district' })}
            </p>
            <h3 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              {selectedName}
              {districtBn && <span className="ml-3 text-2xl font-bold text-cyan-200">{districtBn}</span>}
            </h3>
            {division && (
              <p className="mt-3 text-base font-semibold text-slate-200">
                {pick({ bn: 'বিভাগ: ', en: 'Division: ' })}
                {division}
                {divisionBn && <span className="text-cyan-200"> · {divisionBn}</span>}
              </p>
            )}

            <div className="mt-6 border-t border-white/10 pt-5">
              {infoStatus === 'loading' && (
                <p className="animate-pulse text-sm font-semibold text-cyan-200">
                  {pick({ bn: 'উপজেলার তথ্য লোড হচ্ছে…', en: 'Loading upazilas…' })}
                </p>
              )}
              {infoStatus === 'error' && (
                <p className="text-sm leading-6 text-slate-300">
                  {pick({
                    bn: 'এই জেলার উপজেলার তথ্য এখন পাওয়া যাচ্ছে না। ডিরেক্টরিতে বিস্তারিত দেখুন।',
                    en: 'Upazila details are unavailable for this district right now. See the directory for more.',
                  })}
                </p>
              )}
              {infoStatus === 'ready' && (
                <>
                  <p className="text-sm font-bold text-white">
                    {pick({
                      bn: `উপজেলা (${upazilas.length})`,
                      en: `Upazilas (${upazilas.length})`,
                    })}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {upazilas.map((upazila) => (
                      <span
                        key={upazila.id}
                        className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-100"
                      >
                        {upazila.nameEn}
                        {upazila.nameBn && <span className="text-cyan-200"> · {upazila.nameBn}</span>}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            <a
              href="/modules/gramverse/directory"
              className="mt-7 inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-400"
            >
              {pick({
                bn: 'গ্রামভার্স ডিরেক্টরিতে দেখুন',
                en: 'View in the GramVerse directory',
              })}
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
