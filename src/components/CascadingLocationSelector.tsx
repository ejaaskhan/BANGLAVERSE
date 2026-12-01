import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  Trees,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  fetchLocationChildren,
  fetchUrbanBodiesForDistrict,
  resolveLocationNodeById,
} from '../lib/locationRepo';
import {
  EMPTY_PROFILE_LOCATION,
  type LocationBranch,
  type LocationRecord,
  type ProfileLocationSelection,
} from '../types/location';

interface CascadingLocationSelectorProps {
  value: ProfileLocationSelection;
  onChange: (next: ProfileLocationSelection, meta?: { districtNameEn: string; districtNameBn: string }) => void;
  disabled?: boolean;
  compact?: boolean;
  showAddressPreview?: boolean;
}

interface ComboboxOption {
  id: string;
  name_bn: string;
  name_en: string;
  bbs_code: string | null;
  postcode?: string | null;
  groupLabel?: string;
  raw: LocationRecord;
}

interface SearchableLocationComboboxProps {
  id: string;
  labelBn: string;
  labelEn: string;
  placeholderBn: string;
  placeholderEn: string;
  options: ComboboxOption[];
  selectedId: string | null;
  selectedFallbackLabel?: string | null;
  loading?: boolean;
  disabled?: boolean;
  disabledMessageBn?: string;
  disabledMessageEn?: string;
  emptyOfficialMessageBn?: string;
  emptyOfficialMessageEn?: string;
  onSelect: (option: ComboboxOption | null) => void;
}

function SearchableLocationCombobox({
  id,
  labelBn,
  labelEn,
  placeholderBn,
  placeholderEn,
  options,
  selectedId,
  selectedFallbackLabel,
  loading = false,
  disabled = false,
  disabledMessageBn,
  disabledMessageEn,
  emptyOfficialMessageBn,
  emptyOfficialMessageEn,
  onSelect,
}: SearchableLocationComboboxProps) {
  const { language } = useLanguage();
  const isBn = language === 'bn';
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const selectedOption = useMemo(
    () => options.find((o) => o.id === selectedId) || null,
    [options, selectedId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      const aliases = (o.raw.aliases || []).join(' ').toLowerCase();
      return (
        o.name_en.toLowerCase().includes(q) ||
        o.name_bn.toLowerCase().includes(q) ||
        (o.bbs_code || '').toLowerCase().includes(q) ||
        (o.postcode || '').toLowerCase().includes(q) ||
        aliases.includes(q)
      );
    });
  }, [options, query]);

  const grouped = useMemo(() => {
    const groups: Array<{ label: string | null; items: ComboboxOption[] }> = [];
    const byLabel = new Map<string, ComboboxOption[]>();
    let hasGroups = false;
    for (const item of filtered) {
      if (item.groupLabel) {
        hasGroups = true;
        const arr = byLabel.get(item.groupLabel) || [];
        arr.push(item);
        byLabel.set(item.groupLabel, arr);
      } else {
        const arr = byLabel.get('') || [];
        arr.push(item);
        byLabel.set('', arr);
      }
    }
    if (!hasGroups) {
      return [{ label: null, items: filtered }];
    }
    for (const [label, items] of byLabel.entries()) {
      groups.push({ label: label || null, items });
    }
    return groups;
  }, [filtered]);

  const displayLabel = selectedOption
    ? isBn
      ? `${selectedOption.name_bn} (${selectedOption.name_en})`
      : `${selectedOption.name_en} (${selectedOption.name_bn})`
    : selectedFallbackLabel || null;

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-slate-800">
          {isBn ? labelBn : labelEn}
        </label>
        {!disabled && !loading && (
          <span className="font-mono-num text-[11px] text-slate-500">
            {options.length}
          </span>
        )}
      </div>

      <div className="relative">
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
            disabled
              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
              : open
              ? 'border-[#006A4E] bg-white text-slate-900 ring-2 ring-[#006A4E]/15'
              : 'border-slate-300 bg-white text-slate-900 hover:border-slate-400'
          }`}
        >
          <span className={`truncate ${displayLabel ? 'font-medium text-slate-900' : 'text-slate-400'}`}>
            {loading
              ? isBn
                ? 'লোড হচ্ছে...'
                : 'Loading...'
              : displayLabel ||
                (disabled
                  ? isBn
                    ? disabledMessageBn || 'আগে পূর্ববর্তী স্তর নির্বাচন করুন'
                    : disabledMessageEn || 'Select parent first'
                  : isBn
                  ? placeholderBn
                  : placeholderEn)}
          </span>

          <span className="flex shrink-0 items-center gap-1">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#006A4E]" aria-hidden="true" />
            ) : selectedId && !disabled ? (
              <span
                role="button"
                tabIndex={0}
                aria-label={isBn ? 'মুছুন' : 'Clear selection'}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onSelect(null);
                  }
                }}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            ) : null}
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>

        {open && !disabled && (
          <div
            role="listbox"
            className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
          >
            <div className="border-b border-slate-100 p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isBn ? 'বাংলা, ইংরেজি বা কোড খুঁজুন...' : 'Filter Bengali, English, or BBS code...'}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-[#006A4E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto p-1">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-[#006A4E]" />
                  <span>{isBn ? 'সরকারি তথ্য লোড হচ্ছে...' : 'Loading official records...'}</span>
                </div>
              ) : options.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs leading-relaxed text-slate-500">
                  {isBn
                    ? emptyOfficialMessageBn ||
                      'এই স্তরের কোনো যাচাইকৃত সরকারি রেকর্ড এখনো আমদানি করা হয়নি।'
                    : emptyOfficialMessageEn ||
                      'No verified official records imported for this tier yet.'}
                </div>
              ) : filtered.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs text-slate-500">
                  {isBn ? 'কোনো মিল পাওয়া যায়নি।' : 'No matching locations found.'}
                </div>
              ) : (
                grouped.map((group, gIdx) => (
                  <div key={group.label || gIdx}>
                    {group.label && (
                      <div className="px-2.5 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {group.label}
                      </div>
                    )}
                    {group.items.map((opt) => {
                      const active = opt.id === selectedId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            onSelect(opt);
                            setOpen(false);
                          }}
                          className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'bg-[#006A4E] font-semibold text-white'
                              : 'text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {isBn ? opt.name_bn : opt.name_en}
                            </p>
                            <p
                              className={`truncate text-[11px] ${
                                active ? 'text-emerald-100' : 'text-slate-500'
                              }`}
                            >
                              {isBn ? opt.name_en : opt.name_bn}
                              {opt.postcode ? ` · ${opt.postcode}` : ''}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {opt.bbs_code && (
                              <span
                                className={`font-mono-num text-[10px] ${
                                  active ? 'text-emerald-100' : 'text-slate-400'
                                }`}
                              >
                                {opt.bbs_code}
                              </span>
                            )}
                            {active && <Check className="h-3.5 w-3.5" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function buildFormattedAddresses(nodes: Array<LocationRecord | null | undefined>): {
  bn: string;
  en: string;
} {
  const valid = nodes.filter((n): n is LocationRecord => Boolean(n));
  if (valid.length === 0) return { bn: '', en: '' };
  const reversed = [...valid].reverse();
  return {
    bn: reversed.map((n) => n.name_bn).join(', '),
    en: reversed.map((n) => n.name_en).join(', '),
  };
}

export function CascadingLocationSelector({
  value,
  onChange,
  disabled = false,
  compact = false,
  showAddressPreview = true,
}: CascadingLocationSelectorProps) {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  // Loaded options per tier
  const [divisions, setDivisions] = useState<LocationRecord[]>([]);
  const [districts, setDistricts] = useState<LocationRecord[]>([]);
  const [upazilas, setUpazilas] = useState<LocationRecord[]>([]);
  const [unions, setUnions] = useState<LocationRecord[]>([]);
  const [cityCorps, setCityCorps] = useState<LocationRecord[]>([]);
  const [municipalities, setMunicipalities] = useState<LocationRecord[]>([]);
  const [thanas, setThanas] = useState<LocationRecord[]>([]);
  const [wards, setWards] = useState<LocationRecord[]>([]);
  const [ruralDeepPlaces, setRuralDeepPlaces] = useState<ComboboxOption[]>([]);
  const [urbanDeepPlaces, setUrbanDeepPlaces] = useState<ComboboxOption[]>([]);

  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resolvedFallbackNames, setResolvedFallbackNames] = useState<Record<string, string>>({});

  const setBusy = (key: string, flag: boolean) =>
    setLoadingMap((prev) => ({ ...prev, [key]: flag }));

  const branch: LocationBranch = value.location_branch || 'rural';

  // 1. Load Divisions once
  useEffect(() => {
    let active = true;
    setBusy('division', true);
    fetchLocationChildren({ level: 'division', pageSize: 20 })
      .then((res) => {
        if (!active) return;
        setDivisions(res.items);
        setErrorMsg(null);
      })
      .catch(() => {
        if (active) {
          setErrorMsg(
            isBn
              ? 'বাংলাদেশের অবস্থান তালিকা লোড করতে সমস্যা হয়েছে।'
              : 'Could not load Bangladesh location directory.',
          );
        }
      })
      .finally(() => active && setBusy('division', false));
    return () => {
      active = false;
    };
  }, [isBn]);

  // 2. Load Districts when division_id changes
  useEffect(() => {
    if (!value.division_id) {
      setDistricts([]);
      return;
    }
    let active = true;
    setBusy('district', true);
    fetchLocationChildren({ level: 'district', parentId: value.division_id, pageSize: 80 })
      .then((res) => active && setDistricts(res.items))
      .catch(() => active && setDistricts([]))
      .finally(() => active && setBusy('district', false));
    return () => {
      active = false;
    };
  }, [value.division_id]);

  // 3. Load District children (Upazilas + Urban Bodies) when district_id changes
  useEffect(() => {
    if (!value.district_id) {
      setUpazilas([]);
      setCityCorps([]);
      setMunicipalities([]);
      return;
    }
    let active = true;
    setBusy('districtChildren', true);
    Promise.all([
      fetchLocationChildren({ level: 'upazila', parentId: value.district_id, pageSize: 100 }),
      fetchUrbanBodiesForDistrict(value.district_id),
    ])
      .then(([upzRes, urbanRes]) => {
        if (!active) return;
        setUpazilas(upzRes.items);
        setCityCorps(urbanRes.cityCorporations);
        setMunicipalities(urbanRes.municipalities);
      })
      .catch(() => {
        if (!active) return;
        setUpazilas([]);
        setCityCorps([]);
        setMunicipalities([]);
      })
      .finally(() => active && setBusy('districtChildren', false));
    return () => {
      active = false;
    };
  }, [value.district_id]);

  // 4. Rural: Load Unions when upazila_id changes
  useEffect(() => {
    if (branch !== 'rural' || !value.upazila_id) {
      setUnions([]);
      return;
    }
    let active = true;
    setBusy('union', true);
    fetchLocationChildren({ level: 'union', parentId: value.upazila_id, pageSize: 150 })
      .then((res) => active && setUnions(res.items))
      .catch(() => active && setUnions([]))
      .finally(() => active && setBusy('union', false));
    return () => {
      active = false;
    };
  }, [branch, value.upazila_id]);

  // 5. Urban: Load Thanas when city_corporation_id or municipality_id changes
  const activeUrbanBodyId = value.city_corporation_id || value.municipality_id;
  useEffect(() => {
    if (branch !== 'urban' || !activeUrbanBodyId) {
      setThanas([]);
      return;
    }
    let active = true;
    setBusy('thana', true);
    fetchLocationChildren({ level: 'thana', parentId: activeUrbanBodyId, pageSize: 120 })
      .then((res) => active && setThanas(res.items))
      .catch(() => active && setThanas([]))
      .finally(() => active && setBusy('thana', false));
    return () => {
      active = false;
    };
  }, [branch, activeUrbanBodyId]);

  // 6. Load Wards (Rural: under union; Urban: under thana or city_corp/municipality)
  useEffect(() => {
    const wardParentId =
      branch === 'rural'
        ? value.union_id
        : value.thana_id || value.city_corporation_id || value.municipality_id;

    if (!wardParentId) {
      setWards([]);
      return;
    }
    let active = true;
    setBusy('ward', true);
    fetchLocationChildren({
      level: 'ward',
      parentId: wardParentId,
      branch,
      pageSize: 150,
    })
      .then((res) => active && setWards(res.items))
      .catch(() => active && setWards([]))
      .finally(() => active && setBusy('ward', false));
    return () => {
      active = false;
    };
  }, [branch, value.union_id, value.thana_id, value.city_corporation_id, value.municipality_id]);

  // 7. Load Rural Deep Places (Villages + Mouzas + Postal Localities under Ward/Union/Upazila)
  useEffect(() => {
    if (branch !== 'rural' || (!value.union_id && !value.upazila_id)) {
      setRuralDeepPlaces([]);
      return;
    }
    const villageParent = value.ward_id || value.union_id;
    const localityParent = value.union_id || value.upazila_id;
    let active = true;
    setBusy('ruralDeep', true);
    Promise.all([
      villageParent
        ? fetchLocationChildren({ level: 'village', parentId: villageParent, pageSize: 150 })
        : Promise.resolve({ items: [] }),
      villageParent
        ? fetchLocationChildren({ level: 'mouza', parentId: villageParent, pageSize: 150 })
        : Promise.resolve({ items: [] }),
      localityParent
        ? fetchLocationChildren({ level: 'locality', parentId: localityParent, pageSize: 100 })
        : Promise.resolve({ items: [] }),
    ])
      .then(([vilRes, mouzaRes, locRes]) => {
        if (!active) return;
        const combined: ComboboxOption[] = [
          ...vilRes.items.map((r) => ({
            id: r.id,
            name_bn: r.name_bn,
            name_en: r.name_en,
            bbs_code: r.bbs_code,
            groupLabel: isBn ? 'গ্রাম (Village)' : 'Villages (BBS)',
            raw: r,
          })),
          ...mouzaRes.items.map((r) => ({
            id: r.id,
            name_bn: r.name_bn,
            name_en: r.name_en,
            bbs_code: r.bbs_code,
            groupLabel: isBn ? 'মৌজা (Mouza)' : 'Mouzas (BBS)',
            raw: r,
          })),
          ...locRes.items.map((r) => ({
            id: r.id,
            name_bn: r.name_bn,
            name_en: r.name_en,
            bbs_code: r.bbs_code,
            postcode: r.postcode,
            groupLabel: isBn ? 'ডাক এলাকা / অঞ্চল (Postal Locality)' : 'Postal Localities',
            raw: r,
          })),
        ];
        setRuralDeepPlaces(combined);
      })
      .catch(() => active && setRuralDeepPlaces([]))
      .finally(() => active && setBusy('ruralDeep', false));
    return () => {
      active = false;
    };
  }, [branch, value.ward_id, value.union_id, value.upazila_id, isBn]);

  // 8. Load Urban Deep Places (Mahallas + Postal Localities under Ward/Thana/CityCorp/Municipality)
  useEffect(() => {
    const urbanParent =
      value.ward_id || value.thana_id || value.city_corporation_id || value.municipality_id;
    if (branch !== 'urban' || !urbanParent) {
      setUrbanDeepPlaces([]);
      return;
    }
    let active = true;
    setBusy('urbanDeep', true);
    Promise.all([
      fetchLocationChildren({ level: 'mahalla', parentId: urbanParent, pageSize: 150 }),
      fetchLocationChildren({ level: 'locality', parentId: urbanParent, pageSize: 150 }),
    ])
      .then(([mahRes, locRes]) => {
        if (!active) return;
        const combined: ComboboxOption[] = [
          ...mahRes.items.map((r) => ({
            id: r.id,
            name_bn: r.name_bn,
            name_en: r.name_en,
            bbs_code: r.bbs_code,
            groupLabel: isBn ? 'মহল্লা (Mahalla)' : 'Mahallas (BBS)',
            raw: r,
          })),
          ...locRes.items.map((r) => ({
            id: r.id,
            name_bn: r.name_bn,
            name_en: r.name_en,
            bbs_code: r.bbs_code,
            postcode: r.postcode,
            groupLabel: isBn ? 'এলাকা / ডাকঘর (Locality / Post)' : 'Localities / Postal Areas',
            raw: r,
          })),
        ];
        setUrbanDeepPlaces(combined);
      })
      .catch(() => active && setUrbanDeepPlaces([]))
      .finally(() => active && setBusy('urbanDeep', false));
    return () => {
      active = false;
    };
  }, [branch, value.ward_id, value.thana_id, value.city_corporation_id, value.municipality_id, isBn]);

  // Hydrate fallback label if profile had saved deepest ID before dropdown lists finish loading
  useEffect(() => {
    const deepestId =
      value.village_id ||
      value.mouza_id ||
      value.mahalla_id ||
      value.locality_id ||
      value.ward_id ||
      value.union_id ||
      value.thana_id ||
      value.city_corporation_id ||
      value.municipality_id ||
      value.upazila_id ||
      value.district_id ||
      value.division_id;
    if (!deepestId) return;
    let active = true;
    resolveLocationNodeById(deepestId)
      .then((hit) => {
        if (!active || !hit) return;
        setResolvedFallbackNames((prev) => ({
          ...prev,
          [hit.record.id]: isBn ? hit.record.name_bn : hit.record.name_en,
        }));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [
    value.division_id,
    value.district_id,
    value.upazila_id,
    value.union_id,
    value.city_corporation_id,
    value.municipality_id,
    value.thana_id,
    value.ward_id,
    value.village_id,
    value.mouza_id,
    value.mahalla_id,
    value.locality_id,
    isBn,
  ]);

  const toOptions = (list: LocationRecord[], groupLabel?: string): ComboboxOption[] =>
    list.map((r) => ({
      id: r.id,
      name_bn: r.name_bn,
      name_en: r.name_en,
      bbs_code: r.bbs_code,
      postcode: r.postcode,
      groupLabel,
      raw: r,
    }));

  const urbanBodyOptions = useMemo(
    () => [
      ...toOptions(cityCorps, isBn ? 'সিটি কর্পোরেশন (City Corporation)' : 'City Corporations'),
      ...toOptions(municipalities, isBn ? 'পৌরসভা (Municipality / Paurashava)' : 'Municipalities (Paurashavas)'),
    ],
    [cityCorps, municipalities, isBn],
  );

  // Helper to emit updated selection with fresh bilingual formatted address
  const emitSelection = (
    next: ProfileLocationSelection,
    explicitNodes?: {
      division?: LocationRecord | null;
      district?: LocationRecord | null;
      upazila?: LocationRecord | null;
      cityCorp?: LocationRecord | null;
      municipality?: LocationRecord | null;
      thana?: LocationRecord | null;
      union?: LocationRecord | null;
      ward?: LocationRecord | null;
      deep?: LocationRecord | null;
    },
  ) => {
    const divNode =
      explicitNodes?.division !== undefined
        ? explicitNodes.division
        : divisions.find((d) => d.id === next.division_id) || null;
    const distNode =
      explicitNodes?.district !== undefined
        ? explicitNodes.district
        : districts.find((d) => d.id === next.district_id) || null;
    const upzNode =
      explicitNodes?.upazila !== undefined
        ? explicitNodes.upazila
        : upazilas.find((u) => u.id === next.upazila_id) || null;
    const ccNode =
      explicitNodes?.cityCorp !== undefined
        ? explicitNodes.cityCorp
        : cityCorps.find((c) => c.id === next.city_corporation_id) || null;
    const muniNode =
      explicitNodes?.municipality !== undefined
        ? explicitNodes.municipality
        : municipalities.find((m) => m.id === next.municipality_id) || null;
    const thanaNode =
      explicitNodes?.thana !== undefined
        ? explicitNodes.thana
        : thanas.find((t) => t.id === next.thana_id) || null;
    const unionNode =
      explicitNodes?.union !== undefined
        ? explicitNodes.union
        : unions.find((u) => u.id === next.union_id) || null;
    const wardNode =
      explicitNodes?.ward !== undefined
        ? explicitNodes.ward
        : wards.find((w) => w.id === next.ward_id) || null;
    const deepId = next.village_id || next.mouza_id || next.mahalla_id || next.locality_id;
    const deepNode =
      explicitNodes?.deep !== undefined
        ? explicitNodes.deep
        : [...ruralDeepPlaces, ...urbanDeepPlaces].find((o) => o.id === deepId)?.raw || null;

    const ordered =
      next.location_branch === 'urban'
        ? [divNode, distNode, ccNode, muniNode, thanaNode, wardNode, deepNode]
        : [divNode, distNode, upzNode, unionNode, wardNode, deepNode];

    const formatted = buildFormattedAddresses(ordered);
    onChange(
      {
        ...next,
        formatted_address_bn: formatted.bn,
        formatted_address_en: formatted.en,
      },
      {
        districtNameEn: distNode?.name_en || '',
        districtNameBn: distNode?.name_bn || '',
      },
    );
  };

  const handleDivisionChange = (opt: ComboboxOption | null) => {
    emitSelection(
      {
        ...EMPTY_PROFILE_LOCATION,
        location_branch: value.location_branch || 'rural',
        division_id: opt?.id || null,
      },
      {
        division: opt?.raw || null,
        district: null,
        upazila: null,
        cityCorp: null,
        municipality: null,
        thana: null,
        union: null,
        ward: null,
        deep: null,
      },
    );
  };

  const handleDistrictChange = (opt: ComboboxOption | null) => {
    emitSelection(
      {
        ...EMPTY_PROFILE_LOCATION,
        location_branch: value.location_branch || 'rural',
        division_id: value.division_id,
        district_id: opt?.id || null,
      },
      {
        district: opt?.raw || null,
        upazila: null,
        cityCorp: null,
        municipality: null,
        thana: null,
        union: null,
        ward: null,
        deep: null,
      },
    );
  };

  const handleBranchChange = (nextBranch: LocationBranch) => {
    if (nextBranch === branch && value.location_branch === nextBranch) return;
    emitSelection(
      {
        ...EMPTY_PROFILE_LOCATION,
        location_branch: nextBranch,
        division_id: value.division_id,
        district_id: value.district_id,
      },
      {
        upazila: null,
        cityCorp: null,
        municipality: null,
        thana: null,
        union: null,
        ward: null,
        deep: null,
      },
    );
  };

  const handleUpazilaChange = (opt: ComboboxOption | null) => {
    emitSelection(
      {
        ...value,
        location_branch: 'rural',
        upazila_id: opt?.id || null,
        union_id: null,
        local_government_id: null,
        ward_id: null,
        mouza_id: null,
        village_id: null,
        locality_id: null,
      },
      { upazila: opt?.raw || null, union: null, ward: null, deep: null },
    );
  };

  const handleUnionChange = (opt: ComboboxOption | null) => {
    emitSelection(
      {
        ...value,
        location_branch: 'rural',
        union_id: opt?.id || null,
        ward_id: null,
        mouza_id: null,
        village_id: null,
        locality_id: null,
      },
      { union: opt?.raw || null, ward: null, deep: null },
    );
  };

  const handleUrbanBodyChange = (opt: ComboboxOption | null) => {
    const isCityCorp = opt?.raw.administrative_level === 'city_corporation';
    emitSelection(
      {
        ...value,
        location_branch: 'urban',
        city_corporation_id: opt && isCityCorp ? opt.id : null,
        municipality_id: opt && !isCityCorp ? opt.id : null,
        thana_id: null,
        ward_id: null,
        mahalla_id: null,
        locality_id: null,
      },
      {
        cityCorp: opt && isCityCorp ? opt.raw : null,
        municipality: opt && !isCityCorp ? opt.raw : null,
        thana: null,
        ward: null,
        deep: null,
      },
    );
  };

  const handleThanaChange = (opt: ComboboxOption | null) => {
    emitSelection(
      {
        ...value,
        location_branch: 'urban',
        thana_id: opt?.id || null,
        ward_id: null,
        mahalla_id: null,
        locality_id: null,
      },
      { thana: opt?.raw || null, ward: null, deep: null },
    );
  };

  const handleWardChange = (opt: ComboboxOption | null) => {
    emitSelection(
      {
        ...value,
        ward_id: opt?.id || null,
        mouza_id: null,
        village_id: null,
        mahalla_id: null,
        locality_id: null,
      },
      { ward: opt?.raw || null, deep: null },
    );
  };

  const handleDeepPlaceChange = (opt: ComboboxOption | null) => {
    const lvl = opt?.raw.administrative_level;
    emitSelection(
      {
        ...value,
        village_id: lvl === 'village' ? opt!.id : null,
        mouza_id: lvl === 'mouza' ? opt!.id : null,
        mahalla_id: lvl === 'mahalla' ? opt!.id : null,
        locality_id: lvl === 'locality' ? opt!.id : null,
      },
      { deep: opt?.raw || null },
    );
  };

  const handleResetAll = () => {
    onChange({ ...EMPTY_PROFILE_LOCATION }, { districtNameEn: '', districtNameBn: '' });
  };

  const selectedDeepId =
    value.village_id || value.mouza_id || value.mahalla_id || value.locality_id;
  const hasAnySelection = Boolean(value.division_id || value.district_id);

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Header bar with Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#006A4E]">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isBn
              ? 'বাংলাদেশ জাতীয় অবস্থান নির্বাচক (বিভাগ → জেলা → গ্রামীণ / শহুরে)'
              : 'Bangladesh National Location Selector (Division → District → Rural / Urban)'}
          </span>
        </div>

        {hasAnySelection && !disabled && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'রিসেট' : 'Reset'}</span>
          </button>
        )}
      </div>

      {/* Step 1 & 2: Division & District */}
      <div className={`grid grid-cols-1 gap-4 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
        <SearchableLocationCombobox
          id="loc-division"
          labelBn="১. বিভাগ (Division)"
          labelEn="1. Division (বিভাগ)"
          placeholderBn="বিভাগ নির্বাচন করুন (৮টি বিভাগ)"
          placeholderEn="Select Division (All 8)"
          options={toOptions(divisions)}
          selectedId={value.division_id}
          selectedFallbackLabel={value.division_id ? resolvedFallbackNames[value.division_id] : null}
          loading={Boolean(loadingMap.division)}
          disabled={disabled}
          onSelect={handleDivisionChange}
        />

        <SearchableLocationCombobox
          id="loc-district"
          labelBn="২. জেলা (District)"
          labelEn="2. District (জেলা)"
          placeholderBn="জেলা নির্বাচন করুন"
          placeholderEn="Select District"
          options={toOptions(districts)}
          selectedId={value.district_id}
          selectedFallbackLabel={value.district_id ? resolvedFallbackNames[value.district_id] : null}
          loading={Boolean(loadingMap.district)}
          disabled={disabled || !value.division_id}
          disabledMessageBn="আগে বিভাগ নির্বাচন করুন"
          disabledMessageEn="Select Division first"
          onSelect={handleDistrictChange}
        />
      </div>

      {/* Step 3: Rural vs Urban Branch Toggle (Right after District) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <p className="text-xs font-semibold text-slate-800">
          {isBn
            ? '৩. এলাকার ধরন নির্বাচন করুন (গ্রামীণ নাকি শহুরে)'
            : '3. Choose Area Type (Rural vs. Urban)'}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {isBn
            ? 'শহরের সিটি কর্পোরেশন/পৌরসভা এবং গ্রামীণ উপজেলা/ইউনিয়ন আলাদাভাবে প্রদর্শিত হয়।'
            : 'Keeps rural Upazila/Union hierarchies strictly separate from urban City Corporation/Municipality paths.'}
        </p>

        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={disabled || !value.district_id}
            onClick={() => handleBranchChange('rural')}
            className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
              !value.district_id
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                : branch === 'rural'
                ? 'border-[#006A4E] bg-[#006A4E] text-white'
                : 'border-slate-300 bg-white text-slate-800 hover:border-[#006A4E]'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <Trees className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isBn
                  ? 'গ্রামীণ এলাকা (উপজেলা → ইউনিয়ন → গ্রাম)'
                  : 'Rural Area (Upazila → Union → Village)'}
              </span>
            </span>
            {value.district_id && (
              <span className="font-mono-num text-[11px] opacity-85">{upazilas.length}</span>
            )}
          </button>

          <button
            type="button"
            disabled={disabled || !value.district_id}
            onClick={() => handleBranchChange('urban')}
            className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
              !value.district_id
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                : branch === 'urban'
                ? 'border-[#061428] bg-[#061428] text-white'
                : 'border-slate-300 bg-white text-slate-800 hover:border-[#061428]'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isBn
                  ? 'শহুরে এলাকা (সিটি কর্পোরেশন / পৌরসভা → থানা → ওয়ার্ড)'
                  : 'Urban Area (City Corp / Municipality → Thana → Ward)'}
              </span>
            </span>
            {value.district_id && (
              <span className="font-mono-num text-[11px] opacity-85">
                {cityCorps.length + municipalities.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Step 4–7: Branch-Specific Cascading Selectors */}
      {branch === 'rural' ? (
        <div className={`grid grid-cols-1 gap-4 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
          <SearchableLocationCombobox
            id="loc-upazila"
            labelBn="৪. উপজেলা (Upazila)"
            labelEn="4. Upazila (উপজেলা)"
            placeholderBn="উপজেলা নির্বাচন করুন"
            placeholderEn="Select Upazila"
            options={toOptions(upazilas)}
            selectedId={value.upazila_id}
            selectedFallbackLabel={value.upazila_id ? resolvedFallbackNames[value.upazila_id] : null}
            loading={Boolean(loadingMap.districtChildren)}
            disabled={disabled || !value.district_id}
            disabledMessageBn="আগে জেলা নির্বাচন করুন"
            disabledMessageEn="Select District first"
            onSelect={handleUpazilaChange}
          />

          <SearchableLocationCombobox
            id="loc-union"
            labelBn="৫. ইউনিয়ন (Union)"
            labelEn="5. Union (ইউনিয়ন)"
            placeholderBn="ইউনিয়ন নির্বাচন করুন"
            placeholderEn="Select Union"
            options={toOptions(unions)}
            selectedId={value.union_id}
            selectedFallbackLabel={value.union_id ? resolvedFallbackNames[value.union_id] : null}
            loading={Boolean(loadingMap.union)}
            disabled={disabled || !value.upazila_id}
            disabledMessageBn="আগে উপজেলা নির্বাচন করুন"
            disabledMessageEn="Select Upazila first"
            emptyOfficialMessageBn="এই উপজেলার অধীনে কোনো ইউনিয়ন রেকর্ড নেই (শহুরে এলাকার জন্য উপরের 'শহুরে এলাকা' টগল করুন)।"
            emptyOfficialMessageEn="No rural unions listed under this upazila (switch to Urban Area for City Corporation / Municipality)."
            onSelect={handleUnionChange}
          />

          <SearchableLocationCombobox
            id="loc-rural-ward"
            labelBn="৬. ওয়ার্ড (ঐচ্ছিক — BBS আমদানি সাপেক্ষে)"
            labelEn="6. Ward (Optional — Pending BBS Rural Import)"
            placeholderBn="ওয়ার্ড নির্বাচন করুন (যদি থাকে)"
            placeholderEn="Select Ward (if imported)"
            options={toOptions(wards)}
            selectedId={value.ward_id}
            selectedFallbackLabel={value.ward_id ? resolvedFallbackNames[value.ward_id] : null}
            loading={Boolean(loadingMap.ward)}
            disabled={disabled || !value.union_id}
            disabledMessageBn="আগে ইউনিয়ন নির্বাচন করুন"
            disabledMessageEn="Select Union first"
            emptyOfficialMessageBn="এই ইউনিয়নের সরকারি ওয়ার্ড তালিকা এখনো আমদানি করা হয়নি। আপনি সরাসরি নিচে ডাক এলাকা নির্বাচন করতে পারেন অথবা ইউনিয়ন পর্যন্ত সংরক্ষণ করতে পারেন।"
            emptyOfficialMessageEn="Official rural union wards have not been imported yet for this union. You can select a postal locality below or save at Union level."
            onSelect={handleWardChange}
          />

          <SearchableLocationCombobox
            id="loc-rural-village"
            labelBn="৭. গ্রাম / মৌজা / ডাক এলাকা"
            labelEn="7. Village / Mouza / Postal Locality"
            placeholderBn="গ্রাম, মৌজা বা ডাক এলাকা নির্বাচন করুন"
            placeholderEn="Select Village, Mouza, or Locality"
            options={ruralDeepPlaces}
            selectedId={selectedDeepId}
            selectedFallbackLabel={selectedDeepId ? resolvedFallbackNames[selectedDeepId] : null}
            loading={Boolean(loadingMap.ruralDeep)}
            disabled={disabled || (!value.union_id && !value.upazila_id)}
            disabledMessageBn="আগে উপজেলা বা ইউনিয়ন নির্বাচন করুন"
            disabledMessageEn="Select Upazila or Union first"
            emptyOfficialMessageBn="এই ইউনিয়নের সরকারি BBS গ্রাম/মৌজা তালিকা এখনো আমদানি হয়নি। অ্যাডমিন লোকেশন ম্যানেজমেন্ট থেকে সরকারি CSV/Excel আমদানি করা যাবে।"
            emptyOfficialMessageEn="Official BBS Census village/mouza records are pending import for this union. Authorized Admins can import official CSV/Excel datasets."
            onSelect={handleDeepPlaceChange}
          />
        </div>
      ) : (
        <div className={`grid grid-cols-1 gap-4 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
          <SearchableLocationCombobox
            id="loc-urban-body"
            labelBn="৪. সিটি কর্পোরেশন / পৌরসভা"
            labelEn="4. City Corporation / Municipality"
            placeholderBn="সিটি কর্পোরেশন বা পৌরসভা নির্বাচন করুন"
            placeholderEn="Select City Corporation or Municipality"
            options={urbanBodyOptions}
            selectedId={activeUrbanBodyId}
            selectedFallbackLabel={
              activeUrbanBodyId ? resolvedFallbackNames[activeUrbanBodyId] : null
            }
            loading={Boolean(loadingMap.districtChildren)}
            disabled={disabled || !value.district_id}
            disabledMessageBn="আগে জেলা নির্বাচন করুন"
            disabledMessageEn="Select District first"
            emptyOfficialMessageBn="এই জেলায় কোনো সিটি কর্পোরেশন বা পৌরসভা রেকর্ড পাওয়া যায়নি।"
            emptyOfficialMessageEn="No City Corporation or Municipality records found for this district."
            onSelect={handleUrbanBodyChange}
          />

          <SearchableLocationCombobox
            id="loc-thana"
            labelBn="৫. থানা / জোন (প্রযোজ্য ক্ষেত্রে)"
            labelEn="5. Thana / Metropolitan Zone (Where Applicable)"
            placeholderBn="থানা নির্বাচন করুন"
            placeholderEn="Select Thana / Zone"
            options={toOptions(thanas)}
            selectedId={value.thana_id}
            selectedFallbackLabel={value.thana_id ? resolvedFallbackNames[value.thana_id] : null}
            loading={Boolean(loadingMap.thana)}
            disabled={disabled || !activeUrbanBodyId}
            disabledMessageBn="আগে সিটি কর্পোরেশন বা পৌরসভা নির্বাচন করুন"
            disabledMessageEn="Select City Corporation or Municipality first"
            emptyOfficialMessageBn="এই পৌরসভায় আলাদা মেট্রোপলিটন থানা নেই; সরাসরি পরবর্তী স্তরে যান।"
            emptyOfficialMessageEn="No separate metropolitan thanas under this municipality; continue directly to Ward or Locality."
            onSelect={handleThanaChange}
          />

          <SearchableLocationCombobox
            id="loc-urban-ward"
            labelBn="৬. ওয়ার্ড (Ward)"
            labelEn="6. Ward (ওয়ার্ড)"
            placeholderBn="ওয়ার্ড নির্বাচন করুন"
            placeholderEn="Select Ward"
            options={toOptions(wards)}
            selectedId={value.ward_id}
            selectedFallbackLabel={value.ward_id ? resolvedFallbackNames[value.ward_id] : null}
            loading={Boolean(loadingMap.ward)}
            disabled={disabled || !activeUrbanBodyId}
            disabledMessageBn="আগে সিটি কর্পোরেশন বা পৌরসভা নির্বাচন করুন"
            disabledMessageEn="Select City Corporation or Municipality first"
            emptyOfficialMessageBn="এই শহুরে ইউনিটের সরকারি ওয়ার্ড তালিকা এখনো আমদানি করা হয়নি (ঢাকা, চট্টগ্রাম, খুলনা, রাজশাহী, বরিশাল ও সিলেটে ২৮৫টি BBS সিটি ওয়ার্ড যুক্ত আছে)।"
            emptyOfficialMessageEn="Official BBS wards for this urban body are pending import (285 official City Corporation wards are currently seeded)."
            onSelect={handleWardChange}
          />

          <SearchableLocationCombobox
            id="loc-urban-mahalla"
            labelBn="৭. মহল্লা / এলাকা (Mahalla / Locality)"
            labelEn="7. Mahalla / Locality (মহল্লা / এলাকা)"
            placeholderBn="মহল্লা বা এলাকা নির্বাচন করুন"
            placeholderEn="Select Mahalla or Locality"
            options={urbanDeepPlaces}
            selectedId={selectedDeepId}
            selectedFallbackLabel={selectedDeepId ? resolvedFallbackNames[selectedDeepId] : null}
            loading={Boolean(loadingMap.urbanDeep)}
            disabled={disabled || !activeUrbanBodyId}
            disabledMessageBn="আগে সিটি কর্পোরেশন বা পৌরসভা নির্বাচন করুন"
            disabledMessageEn="Select City Corporation or Municipality first"
            emptyOfficialMessageBn="এই এলাকার সরকারি মহল্লা তালিকা এখনো আমদানি হয়নি। অ্যাডমিনরা BBS মহল্লা ডেটা আমদানি করতে পারবেন।"
            emptyOfficialMessageEn="Official BBS mahallas are pending import for this unit. Admins can import official mahalla datasets."
            onSelect={handleDeepPlaceChange}
          />
        </div>
      )}

      {/* Formatted Bilingual Address Preview */}
      {showAddressPreview && (value.formatted_address_bn || value.formatted_address_en) && (
        <div className="rounded-xl border border-[#006A4E]/25 bg-[#006A4E]/5 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#006A4E]">
            {isBn ? 'নির্বাচিত পূর্ণাঙ্গ ঠিকানা' : 'Selected Formatted Address'}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {isBn ? value.formatted_address_bn : value.formatted_address_en}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {isBn ? value.formatted_address_en : value.formatted_address_bn}
          </p>
        </div>
      )}
    </div>
  );
}
