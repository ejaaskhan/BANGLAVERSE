import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { DigitalGlobe } from './DigitalGlobe';
import { useLanguage } from '../contexts/LanguageContext';

// Interactive Bangladesh map inside the hero globe: the 64 district polygons
// are fetched at runtime from the public bayeziddev/Bangladesh-geocode repo:
// https://github.com/bayeziddev/Bangladesh-geocode/blob/main/geojson/districts.geojson.txt
// Until the GeoJSON loads (or if it fails) DigitalGlobe shows its static
// Bangladesh outline, so the hero never breaks.
const DISTRICTS_GEOJSON_URL =
  'https://raw.githubusercontent.com/bayeziddev/Bangladesh-geocode/main/geojson/districts.geojson.txt';

const LON_MIN = 88.0;
const LON_MAX = 92.7;
const LAT_MIN = 20.6;
const LAT_MAX = 26.7;
// Area the static outline occupies inside the globe (420x420 viewBox).
const MAP_X = 129;
const MAP_Y = 102;
const MAP_WIDTH = 156;
const MAP_HEIGHT = 214;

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
  Chapainawabganj: 'Chapai Nawabganj',
  'Chapai Nawabganj': 'Chapainawabganj',
  Netrokona: 'Netrakona',
  Netrakona: 'Netrokona',
  Jhalokati: 'Jhalokathi',
  Jhalokathi: 'Jhalokati',
  Panchagarh: 'Panchagar',
  Maulvibazar: 'Moulvibazar',
  Moulvibazar: 'Maulvibazar',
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
  const x = MAP_X + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * MAP_WIDTH;
  const y = MAP_Y + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * MAP_HEIGHT;
  return [x, y];
}

function ringToPath(ring: Position[]): string {
  if (ring.length < 3) return '';
  // Keep roughly 90 points per ring; districts are small inside the globe.
  const step = Math.max(1, Math.floor(ring.length / 90));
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

// Hero globe with clickable districts plus the selected district panel
// below it. Children (the globe caption) render between globe and panel.
export function InteractiveDistrictMap({ children }: { children?: ReactNode }) {
  const { pick } = useLanguage();
  const [districts, setDistricts] = useState<DistrictShape[]>([]);
  const [mapStatus, setMapStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedName, setSelectedName] = useState('Tangail');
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
    <div className="flex w-full flex-col items-center">
      <DigitalGlobe
        districts={districts}
        selectedDistrict={selectedName}
        onSelectDistrict={setSelectedName}
      />
      {children}
      <p className="mt-3 text-center text-xs font-semibold text-cyan-200">
        {mapStatus === 'loading'
          ? pick({
              bn: 'জেলার মানচিত্র লোড হচ্ছে…',
              en: 'Loading the district map…',
            })
          : pick({
              bn: 'ইন্টারঅ্যাক্টিভ বাংলাদেশ মানচিত্র — গ্লোবে যেকোনো জেলায় ক্লিক করুন',
              en: 'Interactive Bangladesh Map — click any district in the globe',
            })}
      </p>
      {mapStatus === 'error' && (
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-2 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-400"
        >
          {pick({ bn: 'মানচিত্র আবার লোড করুন', en: 'Retry loading the map' })}
        </button>
      )}

      <aside className="mt-4 w-full max-w-md rounded-3xl border border-white/10 bg-[#071B2E]/80 p-5 text-left shadow-2xl shadow-black/30 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-300">
          {pick({ bn: 'নির্বাচিত জেলা', en: 'Selected district' })}
        </p>
        <h3 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
          {selectedName}
          {districtBn && <span className="ml-3 text-xl font-bold text-cyan-200">{districtBn}</span>}
        </h3>
        {division && (
          <p className="mt-2 text-sm font-semibold text-slate-200">
            {pick({ bn: 'বিভাগ: ', en: 'Division: ' })}
            {division}
            {divisionBn && <span className="text-cyan-200"> · {divisionBn}</span>}
          </p>
        )}

        <div className="mt-4 border-t border-white/10 pt-4">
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
              <div className="mt-3 flex flex-wrap gap-1.5">
                {upazilas.map((upazila) => (
                  <span
                    key={upazila.id}
                    className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100"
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
          className="mt-5 inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-400"
        >
          {pick({
            bn: 'গ্রামভার্স ডিরেক্টরিতে দেখুন',
            en: 'View in the GramVerse directory',
          })}
        </a>
        <p className="mt-4 text-[10px] leading-4 text-slate-400">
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
      </aside>
    </div>
  );
}
