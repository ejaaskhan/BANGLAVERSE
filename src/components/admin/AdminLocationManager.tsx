import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Edit3,
  FileSpreadsheet,
  History,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { ConfirmDialog } from '../ConfirmDialog';
import {
  commitAdminLocationImport,
  createAdminLocation,
  fetchAdminLocationImportLogs,
  fetchAdminLocationIntegrity,
  fetchAdminLocations,
  fetchLocationChildren,
  fetchLocationStats,
  getLocationTemplateDownloadUrl,
  rollbackAdminLocationImport,
  searchBangladeshLocations,
  updateAdminLocation,
  validateAdminLocationImport,
} from '../../lib/locationRepo';
import type {
  BangladeshLocationLevel,
  LocationImportLogRecord,
  LocationImportValidationReport,
  LocationIntegrityReport,
  LocationRecord,
  LocationSearchHit,
  LocationStatsResponse,
} from '../../types/location';

interface AdminLocationManagerProps {
  accessToken?: string;
  liveServerConnected: boolean;
  onNotify?: (type: 'ok' | 'err', text: string) => void;
}

type SubTab = 'browse' | 'import' | 'integrity' | 'logs';

const LEVEL_OPTIONS: Array<{ key: BangladeshLocationLevel; bn: string; en: string }> = [
  { key: 'division', bn: 'বিভাগ (Division)', en: 'Divisions' },
  { key: 'district', bn: 'জেলা (District)', en: 'Districts' },
  { key: 'upazila', bn: 'উপজেলা (Upazila)', en: 'Upazilas' },
  { key: 'city_corporation', bn: 'সিটি কর্পোরেশন', en: 'City Corporations' },
  { key: 'municipality', bn: 'পৌরসভা (Municipality)', en: 'Municipalities' },
  { key: 'thana', bn: 'থানা (Thana)', en: 'Metropolitan Thanas' },
  { key: 'union', bn: 'ইউনিয়ন (Union)', en: 'Unions' },
  { key: 'ward', bn: 'ওয়ার্ড (Ward)', en: 'Wards' },
  { key: 'mouza', bn: 'মৌজা (Mouza)', en: 'Mouzas' },
  { key: 'village', bn: 'গ্রাম (Village)', en: 'Villages' },
  { key: 'mahalla', bn: 'মহল্লা (Mahalla)', en: 'Mahallas' },
  { key: 'locality', bn: 'এলাকা / ডাকঘর', en: 'Localities' },
];

export function AdminLocationManager({
  accessToken,
  liveServerConnected,
  onNotify,
}: AdminLocationManagerProps) {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const [subTab, setSubTab] = useState<SubTab>('browse');
  const [stats, setStats] = useState<LocationStatsResponse | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);

  // Directory browser state
  const [level, setLevel] = useState<BangladeshLocationLevel>('district');
  const [search, setSearch] = useState('');
  const [includeInactive, setIncludeInactive] = useState(true);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<LocationRecord[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [loadingRows, setLoadingRows] = useState(false);

  // Add/Edit form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<LocationRecord | null>(null);
  const [formNameBn, setFormNameBn] = useState('');
  const [formNameEn, setFormNameEn] = useState('');
  const [formBbsCode, setFormBbsCode] = useState('');
  const [formAliases, setFormAliases] = useState('');
  const [formVerification, setFormVerification] = useState<'verified' | 'pending_review' | 'unverified'>('verified');
  const [parentQuery, setParentQuery] = useState('');
  const [parentHits, setParentHits] = useState<LocationSearchHit[]>([]);
  const [selectedParent, setSelectedParent] = useState<{ id: string; label: string } | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);

  // Import state
  const [importLevel, setImportLevel] = useState<BangladeshLocationLevel>('village');
  const [importFileName, setImportFileName] = useState('');
  const [importFormat, setImportFormat] = useState<'csv' | 'xlsx' | 'json'>('csv');
  const [importBase64, setImportBase64] = useState('');
  const [importText, setImportText] = useState('');
  const [validatingImport, setValidatingImport] = useState(false);
  const [committingImport, setCommittingImport] = useState(false);
  const [validationReport, setValidationReport] = useState<LocationImportValidationReport | null>(null);

  // Integrity & Import Logs state
  const [integrity, setIntegrity] = useState<LocationIntegrityReport | null>(null);
  const [loadingIntegrity, setLoadingIntegrity] = useState(false);
  const [importLogs, setImportLogs] = useState<LocationImportLogRecord[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Confirmation modal
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    tone?: 'primary' | 'danger';
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const notify = useCallback(
    (type: 'ok' | 'err', text: string) => {
      if (type === 'ok') {
        setLocalSuccess(text);
        setLocalError(null);
      } else {
        setLocalError(text);
        setLocalSuccess(null);
      }
      onNotify?.(type, text);
    },
    [onNotify],
  );

  const loadStats = useCallback(async () => {
    try {
      const s = await fetchLocationStats();
      setStats(s);
    } catch {
      // ignore
    }
  }, []);

  const loadDirectoryRows = useCallback(async () => {
    setLoadingRows(true);
    try {
      if (accessToken && liveServerConnected) {
        const res = await fetchAdminLocations(accessToken, {
          level,
          search,
          page,
          pageSize: 15,
          includeInactive,
        });
        setRows(res.items);
        setTotalRows(res.total);
      } else {
        // Read-only public browse fallback in preview mode
        const res = await fetchLocationChildren({
          level,
          search,
          page,
          pageSize: 15,
        });
        setRows(res.items);
        setTotalRows(res.total);
      }
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Failed to load locations.');
    } finally {
      setLoadingRows(false);
    }
  }, [accessToken, liveServerConnected, level, search, page, includeInactive, notify]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadDirectoryRows();
  }, [loadDirectoryRows]);

  // Parent autocomplete search for Add/Edit modal
  useEffect(() => {
    const q = parentQuery.trim();
    if (!q) {
      setParentHits([]);
      return;
    }
    const timer = setTimeout(() => {
      searchBangladeshLocations({ q, page: 1, pageSize: 8 })
        .then((res) => setParentHits(res.hits))
        .catch(() => setParentHits([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [parentQuery]);

  const loadIntegrity = useCallback(async () => {
    if (!accessToken || !liveServerConnected) return;
    setLoadingIntegrity(true);
    try {
      const data = await fetchAdminLocationIntegrity(accessToken);
      setIntegrity(data);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Failed to run integrity check.');
    } finally {
      setLoadingIntegrity(false);
    }
  }, [accessToken, liveServerConnected, notify]);

  const loadLogs = useCallback(async () => {
    if (!accessToken || !liveServerConnected) return;
    setLoadingLogs(true);
    try {
      const data = await fetchAdminLocationImportLogs(accessToken);
      setImportLogs(data.logs);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Failed to load import logs.');
    } finally {
      setLoadingLogs(false);
    }
  }, [accessToken, liveServerConnected, notify]);

  useEffect(() => {
    if (subTab === 'integrity') void loadIntegrity();
    if (subTab === 'logs') void loadLogs();
  }, [subTab, loadIntegrity, loadLogs]);

  const resetForm = () => {
    setFormNameBn('');
    setFormNameEn('');
    setFormBbsCode('');
    setFormAliases('');
    setFormVerification('verified');
    setParentQuery('');
    setParentHits([]);
    setSelectedParent(null);
    setEditingRecord(null);
    setShowAddForm(false);
  };

  const openEdit = (rec: LocationRecord) => {
    setEditingRecord(rec);
    setShowAddForm(true);
    setFormNameBn(rec.name_bn);
    setFormNameEn(rec.name_en);
    setFormBbsCode(rec.bbs_code || '');
    setFormAliases((rec.aliases || []).join('; '));
    setFormVerification(rec.verification_status);
    setSelectedParent(rec.parent_id ? { id: rec.parent_id, label: rec.parent_id } : null);
    setParentQuery('');
  };

  const handleSaveLocationForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken || !liveServerConnected) {
      notify(
        'err',
        isBn
          ? 'মাস্টার লোকেশন ডেটা পরিবর্তন করতে অনুমোদিত অ্যাডমিন Supabase সেশন প্রয়োজন।'
          : 'An authenticated Admin/Super Admin Supabase session is required to modify master location records.',
      );
      return;
    }

    const aliasesArr = formAliases
      .split(/[;,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSavingRecord(true);
    try {
      if (editingRecord) {
        await updateAdminLocation(accessToken, editingRecord.id, {
          name_bn: formNameBn.trim(),
          name_en: formNameEn.trim(),
          bbs_code: formBbsCode.trim() || null,
          aliases: aliasesArr,
          parent_id: selectedParent ? selectedParent.id : editingRecord.parent_id,
          verification_status: formVerification,
        });
        notify(
          'ok',
          isBn ? 'অবস্থান রেকর্ড সফলভাবে হালনাগাদ হয়েছে।' : 'Location record updated and audit-logged.',
        );
      } else {
        await createAdminLocation(accessToken, {
          administrative_level: level,
          parent_id: level === 'division' ? null : selectedParent?.id || null,
          name_bn: formNameBn.trim(),
          name_en: formNameEn.trim(),
          bbs_code: formBbsCode.trim() || null,
          aliases: aliasesArr,
          verification_status: formVerification,
        });
        notify(
          'ok',
          isBn ? 'নতুন অবস্থান রেকর্ড যুক্ত করা হয়েছে।' : 'New location record created and audit-logged.',
        );
      }
      resetForm();
      await Promise.all([loadDirectoryRows(), loadStats()]);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Could not save location record.');
    } finally {
      setSavingRecord(false);
    }
  };

  const requestToggleActive = (rec: LocationRecord) => {
    if (!accessToken || !liveServerConnected) {
      notify(
        'err',
        isBn
          ? 'অ্যাডমিন সেশন ছাড়া রেকর্ডের অবস্থা পরিবর্তন করা যাবে না।'
          : 'Admin authentication is required to deactivate or reactivate records.',
      );
      return;
    }

    const nextActive = !rec.is_active;
    setConfirmState({
      title: nextActive
        ? isBn
          ? 'রেকর্ড পুনরায় সক্রিয় করুন'
          : 'Reactivate Location Record'
        : isBn
        ? 'রেকর্ড নিষ্ক্রিয় করুন'
        : 'Deactivate Location Record',
      description: `${rec.name_en} (${rec.name_bn})`,
      confirmLabel: nextActive
        ? isBn
          ? 'সক্রিয় করুন'
          : 'Activate'
        : isBn
        ? 'নিষ্ক্রিয় করুন'
        : 'Mark Inactive',
      tone: nextActive ? 'primary' : 'danger',
      onConfirm: async () => {
        await updateAdminLocation(accessToken, rec.id, { is_active: nextActive });
        notify(
          'ok',
          nextActive
            ? isBn
              ? 'রেকর্ড পুনরায় সক্রিয় করা হয়েছে।'
              : 'Location record reactivated.'
            : isBn
            ? 'রেকর্ড নিষ্ক্রিয় করা হয়েছে।'
            : 'Location record marked inactive.',
        );
        await Promise.all([loadDirectoryRows(), loadStats()]);
      },
    });
  };

  const handleFileChange = (file: File | null) => {
    setValidationReport(null);
    if (!file) {
      setImportFileName('');
      setImportBase64('');
      setImportText('');
      return;
    }

    const lower = file.name.toLowerCase();
    const fmt: 'csv' | 'xlsx' | 'json' = lower.endsWith('.xlsx')
      ? 'xlsx'
      : lower.endsWith('.json')
      ? 'json'
      : 'csv';

    setImportFileName(file.name);
    setImportFormat(fmt);

    const reader = new FileReader();
    if (fmt === 'xlsx') {
      reader.onload = () => {
        const result = String(reader.result || '');
        const b64 = result.includes(',') ? result.split(',')[1] : result;
        setImportBase64(b64);
        setImportText('');
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = () => {
        setImportText(String(reader.result || ''));
        setImportBase64('');
      };
      reader.readAsText(file, 'utf-8');
    }
  };

  const handleValidateImport = async () => {
    if (!accessToken || !liveServerConnected) {
      notify(
        'err',
        isBn
          ? 'ডেটাসেট যাচাই ও আমদানির জন্য অ্যাডমিন Supabase সেশন আবশ্যক।'
          : 'Live Admin Supabase session is required to validate and import official datasets.',
      );
      return;
    }
    if (!importFileName || (!importText && !importBase64)) {
      notify('err', isBn ? 'আগে একটি CSV, Excel (.xlsx) বা JSON ফাইল নির্বাচন করুন।' : 'Please select a CSV, Excel (.xlsx), or JSON file first.');
      return;
    }

    setValidatingImport(true);
    try {
      const res = await validateAdminLocationImport(accessToken, {
        fileName: importFileName,
        fileFormat: importFormat,
        targetLevel: importLevel,
        contentBase64: importBase64 || undefined,
        textContent: importText || undefined,
      });
      setValidationReport(res.report);
      notify(
        'ok',
        isBn
          ? `যাচাই সম্পন্ন: ${res.report.validRows}টি বৈধ সারি, ${res.report.duplicateRows}টি ডুপ্লিকেট।`
          : `Validation complete: ${res.report.validRows} valid row(s), ${res.report.duplicateRows} duplicate(s) skipped.`,
      );
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Validation failed.');
    } finally {
      setValidatingImport(false);
    }
  };

  const requestCommitImport = () => {
    if (!validationReport || validationReport.validRows === 0 || !accessToken) return;
    setConfirmState({
      title: isBn ? 'অবস্থান ডেটাসেট আমদানি নিশ্চিত করুন' : 'Commit Verified Location Import',
      description: isBn
        ? `${importFileName} থেকে ${validationReport.validRows}টি বৈধ "${importLevel}" রেকর্ড যুক্ত করা হবে (পরে প্রয়োজনে রোলব্যাক করা যাবে)।`
        : `Insert ${validationReport.validRows} verified "${importLevel}" record(s) from ${importFileName}. You can roll back this batch later from Import Logs.`,
      confirmLabel: isBn ? 'আমদানি সম্পন্ন করুন' : 'Commit Import',
      tone: 'primary',
      onConfirm: async () => {
        setCommittingImport(true);
        try {
          const res = await commitAdminLocationImport(accessToken, {
            fileName: importFileName,
            fileFormat: importFormat,
            targetLevel: importLevel,
            contentBase64: importBase64 || undefined,
            textContent: importText || undefined,
          });
          notify(
            'ok',
            isBn
              ? `ব্যাচ ${res.log.batch_code}: ${res.log.inserted_count}টি রেকর্ড সফলভাবে যুক্ত হয়েছে।`
              : `Batch ${res.log.batch_code}: imported ${res.log.inserted_count} record(s).`,
          );
          setValidationReport(null);
          setImportFileName('');
          setImportBase64('');
          setImportText('');
          await Promise.all([loadStats(), loadLogs(), loadDirectoryRows()]);
        } finally {
          setCommittingImport(false);
        }
      },
    });
  };

  const requestRollbackBatch = (log: LocationImportLogRecord) => {
    if (!accessToken) return;
    setConfirmState({
      title: isBn ? 'আমদানি ব্যাচ রোলব্যাক করুন' : 'Roll Back Import Batch',
      description: isBn
        ? `ব্যাচ ${log.batch_code} (${log.file_name}) দ্বারা যুক্ত ${log.inserted_count}টি রেকর্ড অপসারণ করা হবে।`
        : `Remove all ${log.inserted_count} record(s) inserted by batch ${log.batch_code} (${log.file_name}).`,
      confirmLabel: isBn ? 'রোলব্যাক নিশ্চিত করুন' : 'Roll Back Batch',
      tone: 'danger',
      onConfirm: async () => {
        const res = await rollbackAdminLocationImport(accessToken, log.id);
        notify(
          'ok',
          isBn
            ? `রোলব্যাক সম্পন্ন: ${res.removedCount}টি রেকর্ড অপসারিত হয়েছে।`
            : `Rollback complete: removed ${res.removedCount} record(s).`,
        );
        await Promise.all([loadStats(), loadLogs(), loadDirectoryRows()]);
      },
    });
  };

  const totalPages = Math.max(1, Math.ceil(totalRows / 15));

  return (
    <div className="space-y-6">
      {/* Header & Coverage Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#006A4E]">
              GRAMVERSE · {isBn ? 'জাতীয় অবস্থান ডেটাবেজ' : 'Bangladesh National Location Master'}
            </p>
            <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
              {isBn ? 'অবস্থান ব্যবস্থাপনা ও সরকারি ডেটা আমদানি' : 'Location Management & Official Dataset Importer'}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {isBn
                ? 'শুধু অনুমোদিত অ্যাডমিনরাই অবস্থান যোগ, সম্পাদনা, নিষ্ক্রিয়করণ, CSV/Excel/JSON আমদানি এবং ব্যাচ রোলব্যাক করতে পারবেন।'
                : 'Authorized Admins can add missing locations, edit Bengali/English names, re-parent records, import CSV/Excel/JSON datasets, scan integrity, and roll back batches.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'browse', bn: 'ডিরেক্টরি ও সম্পাদনা', en: 'Directory & CRUD', icon: Database },
                { key: 'import', bn: 'CSV / Excel আমদানি', en: 'Bulk Importer', icon: Upload },
                { key: 'integrity', bn: 'সঠিকতা যাচাই', en: 'Integrity Scan', icon: ShieldAlert },
                { key: 'logs', bn: 'উৎস ও আমদানি লগ', en: 'Sources & Logs', icon: History },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSubTab(tab.key)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#061428] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? tab.bn : tab.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary KPI Strip */}
        {stats && (
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4 lg:grid-cols-6">
            {[
              { bn: 'বিভাগ / জেলা', en: 'Div / Dist', val: `${stats.counts.division} / ${stats.counts.district}` },
              { bn: 'উপজেলা', en: 'Upazilas', val: stats.counts.upazila.toLocaleString() },
              { bn: 'সিটি / পৌরসভা', en: 'City / Muni', val: `${stats.counts.city_corporation} / ${stats.counts.municipality}` },
              { bn: 'থানা / ইউনিয়ন', en: 'Thana / Union', val: `${stats.counts.thana} / ${stats.counts.union.toLocaleString()}` },
              { bn: 'ওয়ার্ড / ডাক এলাকা', en: 'Wards / Localities', val: `${stats.counts.ward} / ${stats.counts.locality.toLocaleString()}` },
              { bn: 'গ্রাম / মৌজা / মহল্লা', en: 'Vil / Mouza / Mah', val: `${stats.counts.village} / ${stats.counts.mouza} / ${stats.counts.mahalla}` },
            ].map((k) => (
              <div key={k.en} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <p className="text-[11px] text-slate-500">{isBn ? k.bn : k.en}</p>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-slate-900">{k.val}</p>
              </div>
            ))}
          </div>
        )}

        {!liveServerConnected && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {isBn
                ? 'প্রিভিউ মোডে মাস্টার লোকেশন তালিকা পঠনযোগ্য; নতুন রেকর্ড যোগ, সম্পাদনা বা আমদানি করতে সার্ভার-যাচাইকৃত অ্যাডমিন Supabase লগইন আবশ্যক।'
                : 'Master locations are read-only in preview mode. Sign in with a verified Admin/Super Admin Supabase account and configure SUPABASE_SERVICE_ROLE_KEY to run mutations, bulk imports, or rollbacks.'}
            </span>
          </div>
        )}

        {localError && (
          <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800">
            {localError}
          </p>
        )}
        {localSuccess && (
          <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-[#006A4E]">
            {localSuccess}
          </p>
        )}
      </div>

      {/* SUB-TAB 1: DIRECTORY & CRUD */}
      {subTab === 'browse' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label={isBn ? 'প্রশাসনিক স্তর' : 'Administrative level'}
                  value={level}
                  onChange={(e) => {
                    setLevel(e.target.value as BangladeshLocationLevel);
                    setPage(1);
                  }}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-[#006A4E] focus:outline-none"
                >
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {isBn ? opt.bn : opt.en}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder={isBn ? 'নাম বা BBS কোড খুঁজুন...' : 'Filter name or BBS code...'}
                    className="min-h-[40px] w-56 rounded-lg border border-slate-300 pl-8 pr-3 text-xs text-slate-900 focus:border-[#006A4E] focus:outline-none"
                  />
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={includeInactive}
                    onChange={(e) => setIncludeInactive(e.target.checked)}
                    className="rounded border-slate-300 text-[#006A4E]"
                  />
                  <span>{isBn ? 'নিষ্ক্রিয়সহ দেখুন' : 'Include inactive'}</span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowAddForm(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#006A4E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#00503B]"
              >
                <Plus className="h-4 w-4" />
                <span>{isBn ? 'নতুন অবস্থান যোগ করুন' : 'Add Missing Location'}</span>
              </button>
            </div>

            {/* Inline Add/Edit Drawer */}
            {showAddForm && (
              <form
                onSubmit={handleSaveLocationForm}
                className="mt-5 space-y-4 rounded-xl border border-[#006A4E]/30 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingRecord
                      ? isBn
                        ? `সম্পাদনা: ${editingRecord.name_bn} (${editingRecord.name_en})`
                        : `Edit Record: ${editingRecord.name_en}`
                      : isBn
                      ? `নতুন "${level}" রেকর্ড যুক্ত করুন`
                      : `Add Missing "${level}" Record`}
                  </h3>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'বাংলা নাম *' : 'Bengali Name (name_bn) *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formNameBn}
                      onChange={(e) => setFormNameBn(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'ইংরেজি নাম *' : 'English Name (name_en) *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formNameEn}
                      onChange={(e) => setFormNameEn(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'BBS জিওকোড (ঐচ্ছিক)' : 'Official BBS Code (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={formBbsCode}
                      onChange={(e) => setFormBbsCode(e.target.value)}
                      placeholder="e.g. BD309385"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-num text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'বিকল্প নাম / বানান (; দিয়ে আলাদা)' : 'Aliases (semicolon separated)'}
                    </label>
                    <input
                      type="text"
                      value={formAliases}
                      onChange={(e) => setFormAliases(e.target.value)}
                      placeholder="Sakhipur; সখীপুর"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'যাচাই অবস্থা' : 'Verification Status'}
                    </label>
                    <select
                      value={formVerification}
                      onChange={(e) =>
                        setFormVerification(
                          e.target.value as 'verified' | 'pending_review' | 'unverified',
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      <option value="verified">{isBn ? 'যাচাইকৃত (Verified)' : 'Verified'}</option>
                      <option value="pending_review">{isBn ? 'পর্যালোচনাধীন' : 'Pending Review'}</option>
                      <option value="unverified">{isBn ? 'অযাচাইকৃত' : 'Unverified'}</option>
                    </select>
                  </div>

                  {level !== 'division' && (
                    <div className="relative">
                      <label className="block text-xs font-semibold text-slate-700">
                        {isBn ? 'প্যারেন্ট অবস্থান খুঁজুন *' : 'Assign Parent Location *'}
                      </label>
                      <input
                        type="text"
                        value={parentQuery}
                        onChange={(e) => setParentQuery(e.target.value)}
                        placeholder={
                          selectedParent
                            ? selectedParent.label
                            : isBn
                            ? 'প্যারেন্ট নাম বা BBS কোড লিখুন...'
                            : 'Search parent name or BBS code...'
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                      />
                      {parentHits.length > 0 && (
                        <div className="absolute left-0 right-0 z-30 mt-1 max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-md">
                          {parentHits.map((hit) => (
                            <button
                              key={hit.record.id}
                              type="button"
                              onClick={() => {
                                setSelectedParent({
                                  id: hit.record.id,
                                  label: `${hit.record.name_en} (${hit.record.administrative_level})`,
                                });
                                setParentQuery(`${hit.record.name_en} — ${hit.record.name_bn}`);
                                setParentHits([]);
                              }}
                              className="block w-full border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-slate-50"
                            >
                              <p className="font-semibold text-slate-900">
                                {hit.record.name_en} ({hit.record.name_bn}) · {hit.record.administrative_level}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">{hit.path_en}</p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
                  >
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={savingRecord}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00503B] disabled:opacity-60"
                  >
                    {savingRecord && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{editingRecord ? (isBn ? 'হালনাগাদ করুন' : 'Save Changes') : isBn ? 'সংরক্ষণ করুন' : 'Create Location'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Paginated Master Table */}
            <div className="mt-4 overflow-x-auto">
              {loadingRows ? (
                <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-[#006A4E]" />
                  <span>{isBn ? 'লোড হচ্ছে...' : 'Loading records...'}</span>
                </div>
              ) : rows.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
                  {isBn
                    ? `এই স্তরে (${level}) কোনো রেকর্ড পাওয়া যায়নি। "CSV / Excel আমদানি" ট্যাব থেকে সরকারি BBS ডেটা আমদানি করুন।`
                    : `No records currently indexed for level "${level}". Use the Bulk Importer tab to import official BBS datasets.`}
                </div>
              ) : (
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2 pr-3">{isBn ? 'বাংলা নাম' : 'Bengali'}</th>
                      <th className="py-2 pr-3">{isBn ? 'ইংরেজি নাম' : 'English'}</th>
                      <th className="py-2 pr-3">{isBn ? 'BBS কোড' : 'BBS Code'}</th>
                      <th className="py-2 pr-3">{isBn ? 'ধরন' : 'Type'}</th>
                      <th className="py-2 pr-3">{isBn ? 'অবস্থা' : 'Status'}</th>
                      <th className="py-2 text-right">{isBn ? 'অ্যাকশন' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((rec) => (
                      <tr key={rec.id} className={!rec.is_active ? 'bg-slate-50 opacity-65' : ''}>
                        <td className="py-2.5 pr-3 font-medium text-slate-900">{rec.name_bn}</td>
                        <td className="py-2.5 pr-3 text-slate-800">{rec.name_en}</td>
                        <td className="py-2.5 pr-3 font-mono-num text-[11px] text-slate-600">
                          {rec.bbs_code || '—'}
                        </td>
                        <td className="py-2.5 pr-3 capitalize text-slate-600">{rec.location_type}</td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`text-[11px] font-semibold ${
                              !rec.is_active
                                ? 'text-slate-500'
                                : rec.verification_status === 'verified'
                                ? 'text-[#006A4E]'
                                : 'text-amber-700'
                            }`}
                          >
                            {!rec.is_active
                              ? isBn
                                ? 'নিষ্ক্রিয়'
                                : 'Inactive'
                              : rec.verification_status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(rec)}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Edit3 className="h-3 w-3" />
                              <span>{isBn ? 'সম্পাদনা' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => requestToggleActive(rec)}
                              className={`rounded border px-2 py-1 text-[11px] font-semibold ${
                                rec.is_active
                                  ? 'border-red-200 text-red-700 hover:bg-red-50'
                                  : 'border-emerald-200 text-[#006A4E] hover:bg-emerald-50'
                              }`}
                            >
                              {rec.is_active
                                ? isBn
                                  ? 'নিষ্ক্রিয়'
                                  : 'Deactivate'
                                : isBn
                                ? 'সক্রিয়'
                                : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
              <span>
                {isBn
                  ? `মোট ${totalRows.toLocaleString()} টি রেকর্ড · পৃষ্ঠা ${page} / ${totalPages}`
                  : `${totalRows.toLocaleString()} record(s) · Page ${page} of ${totalPages}`}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                >
                  {isBn ? 'আগে' : 'Prev'}
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                >
                  {isBn ? 'পরে' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: BULK CSV / EXCEL / JSON IMPORTER */}
      {subTab === 'import' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {isBn
                    ? 'সরকারি CSV / Excel (.xlsx) / JSON ডেটাসেট আমদানি'
                    : 'Official CSV / Excel (.xlsx) / JSON Dataset Importer'}
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  {isBn
                    ? 'প্রতিটি আমদানির আগে ডুপ্লিকেট, অনুপস্থিত প্যারেন্ট এবং ভুল প্রশাসনিক স্তর স্বয়ংক্রিয়ভাবে যাচাই করা হয়। প্রয়োজনে যেকোনো ব্যাচ এক ক্লিকে রোলব্যাক করা যাবে।'
                    : 'Every upload runs through dry-run validation (duplicate detection, missing parent check, and invalid hierarchy detection) before committing, with full batch rollback support.'}
                </p>
              </div>

              <a
                href={getLocationTemplateDownloadUrl(importLevel)}
                download
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#006A4E] bg-[#006A4E]/5 px-3.5 py-1.5 text-xs font-semibold text-[#006A4E] hover:bg-[#006A4E]/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {isBn ? `${importLevel} CSV টেমপ্লেট ডাউনলোড` : `Download ${importLevel} CSV Template`}
                </span>
              </a>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  {isBn ? '১. লক্ষ্য প্রশাসনিক স্তর' : '1. Target Administrative Level'}
                </label>
                <select
                  value={importLevel}
                  onChange={(e) => {
                    setImportLevel(e.target.value as BangladeshLocationLevel);
                    setValidationReport(null);
                  }}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900"
                >
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {isBn ? opt.bn : opt.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-800">
                  {isBn ? '২. ডেটাসেট ফাইল নির্বাচন (.csv, .xlsx, .json)' : '2. Upload Official File (.csv, .xlsx, .json)'}
                </label>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept=".csv,.xlsx,.json"
                    onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                    className="block w-full max-w-md text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-[#061428] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#0d2444]"
                  />
                  {importFileName && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#006A4E]">
                      <FileSpreadsheet className="h-4 w-4" />
                      {importFileName} ({importFormat.toUpperCase()})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={validatingImport || !importFileName}
                onClick={handleValidateImport}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#061428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d2444] disabled:opacity-50"
              >
                {validatingImport && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isBn ? 'ড্রাই-রান যাচাই করুন' : 'Validate Dataset (Dry-Run)'}</span>
              </button>

              {validationReport && validationReport.validRows > 0 && (
                <button
                  type="button"
                  disabled={committingImport}
                  onClick={requestCommitImport}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00503B] disabled:opacity-50"
                >
                  {committingImport && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {isBn
                      ? `${validationReport.validRows}টি বৈধ সারি আমদানি করুন`
                      : `Commit ${validationReport.validRows} Verified Row(s)`}
                  </span>
                </button>
              )}
            </div>

            {/* Validation Report Preview */}
            {validationReport && (
              <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-500">{isBn ? 'মোট সারি' : 'Total Rows'}</p>
                    <p className="font-mono-num text-lg font-bold text-slate-900">
                      {validationReport.totalRows}
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <p className="text-[11px] text-[#006A4E]">{isBn ? 'বৈধ সারি' : 'Valid Ready'}</p>
                    <p className="font-mono-num text-lg font-bold text-[#006A4E]">
                      {validationReport.validRows}
                    </p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <p className="text-[11px] text-amber-800">{isBn ? 'ডুপ্লিকেট বাদ' : 'Duplicates'}</p>
                    <p className="font-mono-num text-lg font-bold text-amber-800">
                      {validationReport.duplicateRows}
                    </p>
                  </div>
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-[11px] text-red-700">{isBn ? 'প্যারেন্ট অনুপস্থিত' : 'Missing Parents'}</p>
                    <p className="font-mono-num text-lg font-bold text-red-700">
                      {validationReport.missingParentRows}
                    </p>
                  </div>
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-[11px] text-red-700">{isBn ? 'ভুল স্তর / ফিল্ড' : 'Hierarchy/Field Errors'}</p>
                    <p className="font-mono-num text-lg font-bold text-red-700">
                      {validationReport.invalidHierarchyRows + validationReport.invalidFieldRows}
                    </p>
                  </div>
                </div>

                {validationReport.preview.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                      <thead className="bg-slate-50">
                        <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">{isBn ? 'বাংলা' : 'Bengali'}</th>
                          <th className="px-3 py-2">{isBn ? 'ইংরেজি' : 'English'}</th>
                          <th className="px-3 py-2">{isBn ? 'প্যারেন্ট' : 'Parent'}</th>
                          <th className="px-3 py-2">{isBn ? 'ফলাফল' : 'Validation'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {validationReport.preview.map((row) => (
                          <tr key={`${row.row}-${row.name_en}`}>
                            <td className="px-3 py-2 font-mono-num text-slate-500">{row.row}</td>
                            <td className="px-3 py-2">{row.name_bn || '—'}</td>
                            <td className="px-3 py-2">{row.name_en || '—'}</td>
                            <td className="px-3 py-2 text-slate-600">{row.parent_label}</td>
                            <td className="px-3 py-2">
                              <span
                                className={`font-semibold ${
                                  row.status === 'valid'
                                    ? 'text-[#006A4E]'
                                    : row.status === 'duplicate'
                                    ? 'text-amber-700'
                                    : 'text-red-700'
                                }`}
                              >
                                {row.status}
                              </span>
                              {row.reason && (
                                <span className="ml-1.5 text-[11px] text-slate-500">
                                  — {row.reason}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Exact Official Download Instructions for Remaining BBS Census Data */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
              <p className="font-bold text-slate-900">
                {isBn
                  ? 'অবশিষ্ট সরকারি গ্রাম, মৌজা, গ্রামীণ ওয়ার্ড ও মহল্লা সংগ্রহের নির্দেশিকা'
                  : 'How to Obtain Remaining Official BBS Census Village, Mouza, Rural Ward & Mahalla Files'}
              </p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4">
                <li>
                  <strong>Bangladesh Bureau of Statistics (bbs.gov.bd):</strong> Download the official{' '}
                  <em>Population & Housing Census Geo-Code (Small Area Atlas / Zila Community Report)</em> Excel/CSV release containing Mouza, Village, Rural Ward, and Mahalla BBS codes.
                </li>
                <li>
                  <strong>Bangladesh National GIS Portal (gis.gov.bd) & DGHS Location Registry (en.info.shr.dghs.gov.bd):</strong> Export Division/District/Upazila/Union/Ward/Village tables with standard BBS 2+2+2+2+3+2 geo-codes.
                </li>
                <li>
                  Download our import-ready CSV template above, map columns (<code>name_bn</code>,{' '}
                  <code>name_en</code>, <code>bbs_code</code>, <code>parent_bbs_code</code> or{' '}
                  <code>parent_name_en</code>), validate here, and commit in order:{' '}
                  <strong>Wards → Mouzas → Villages → Mahallas</strong>.
                </li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: INTEGRITY & UNVERIFIED QUEUE */}
      {subTab === 'integrity' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {isBn ? 'ডেটাবেজ সঠিকতা ও অযাচাইকৃত রেকর্ড' : 'Hierarchy Integrity & Unverified Queue'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {isBn
                  ? 'ডুপ্লিকেট BBS কোড, একই প্যারেন্টের অধীনে ডুপ্লিকেট নাম এবং বিচ্ছিন্ন প্যারেন্ট রেফারেন্স পরীক্ষা করে।'
                  : 'Detects duplicate BBS codes, duplicate sibling names, orphan parent references, and records awaiting verification.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadIntegrity()}
              disabled={loadingIntegrity || !liveServerConnected}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingIntegrity ? 'animate-spin' : ''}`} />
              <span>{isBn ? 'পুনরায় পরীক্ষা' : 'Re-Scan'}</span>
            </button>
          </div>

          {!liveServerConnected ? (
            <p className="py-6 text-xs text-slate-500">
              {isBn
                ? 'সঠিকতা স্ক্যান চালাতে অনুমোদিত অ্যাডমিন সেশন প্রয়োজন।'
                : 'Sign in with an Admin account to run live server-side integrity diagnostics.'}
            </p>
          ) : loadingIntegrity || !integrity ? (
            <div className="flex items-center gap-2 py-8 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#006A4E]" />
              <span>{isBn ? 'স্ক্যান চলছে...' : 'Scanning location hierarchy...'}</span>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{isBn ? 'পরীক্ষিত রেকর্ড' : 'Checked Records'}</p>
                  <p className="font-mono-num text-xl font-bold text-slate-900">
                    {integrity.checkedRecords.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{isBn ? 'ডুপ্লিকেট BBS কোড' : 'Duplicate BBS Codes'}</p>
                  <p className="font-mono-num text-xl font-bold text-slate-900">
                    {integrity.duplicateBbsCodes.length}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{isBn ? 'বিচ্ছিন্ন প্যারেন্ট' : 'Orphan Parents'}</p>
                  <p className="font-mono-num text-xl font-bold text-slate-900">
                    {integrity.orphanParents.length}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">{isBn ? 'অযাচাইকৃত রেকর্ড' : 'Unverified Queue'}</p>
                  <p className="font-mono-num text-xl font-bold text-amber-700">
                    {integrity.unverifiedRecords.length}
                  </p>
                </div>
              </div>

              {integrity.unverifiedRecords.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-[#006A4E]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {isBn
                      ? 'বর্তমানে কোনো অযাচাইকৃত রেকর্ড বাকি নেই এবং প্যারেন্ট-চাইল্ড সম্পর্ক অক্ষুণ্ণ আছে।'
                      : 'All currently indexed records are verified with zero orphan parent references.'}
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-800">
                    {isBn ? 'পর্যালোচনাধীন / অযাচাইকৃত তালিকা' : 'Unverified / Pending Review Records'}
                  </h4>
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {integrity.unverifiedRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">
                            {rec.name_bn} ({rec.name_en})
                          </span>
                          <span className="ml-2 text-slate-500">
                            · {rec.administrative_level} · {rec.verification_status}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!accessToken) return;
                            await updateAdminLocation(accessToken, rec.id, {
                              verification_status: 'verified',
                            });
                            notify('ok', isBn ? 'রেকর্ড যাচাইকৃত হিসেবে চিহ্নিত হয়েছে।' : 'Marked as verified.');
                            await loadIntegrity();
                          }}
                          className="rounded bg-[#006A4E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#00503B]"
                        >
                          {isBn ? 'যাচাই নিশ্চিত করুন' : 'Approve & Verify'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 4: DATA SOURCES & IMPORT LOGS */}
      {subTab === 'logs' && (
        <div className="space-y-4">
          {/* Authoritative Data Sources */}
          {stats && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-bold text-slate-900">
                {isBn ? 'নিবন্ধিত সরকারি তথ্যের উৎস' : 'Registered Authoritative Data Sources'}
              </h3>
              <div className="mt-4 divide-y divide-slate-100">
                {stats.sources.map((src) => (
                  <div key={src.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">
                        {isBn ? src.name_bn : src.name_en}
                      </p>
                      <p className="mt-0.5 text-slate-600">{src.authority} · {src.dataset_version}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{src.notes}</p>
                    </div>
                    <a
                      href={src.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#006A4E] hover:underline"
                    >
                      {src.code} ↗
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Import History & Rollback */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-display text-base font-bold text-slate-900">
              {isBn ? 'আমদানি ইতিহাস ও রোলব্যাক' : 'Import Batch History & Rollback'}
            </h3>
            {loadingLogs ? (
              <p className="py-6 text-xs text-slate-500">
                {isBn ? 'লগ লোড হচ্ছে...' : 'Loading import logs...'}
              </p>
            ) : importLogs.length === 0 ? (
              <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                {isBn
                  ? 'এখনো কোনো অ্যাডমিন CSV/Excel/JSON আমদানি ব্যাচ চালানো হয়নি।'
                  : 'No manual CSV/Excel/JSON import batches committed yet.'}
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2 pr-3">{isBn ? 'ব্যাচ কোড' : 'Batch'}</th>
                      <th className="py-2 pr-3">{isBn ? 'ফাইল' : 'File'}</th>
                      <th className="py-2 pr-3">{isBn ? 'স্তর' : 'Level'}</th>
                      <th className="py-2 pr-3">{isBn ? 'যুক্ত / বাদ / ত্রুটি' : 'In / Dup / Err'}</th>
                      <th className="py-2 pr-3">{isBn ? 'অবস্থা' : 'Status'}</th>
                      <th className="py-2 text-right">{isBn ? 'রোলব্যাক' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {importLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 pr-3 font-mono-num font-semibold text-slate-900">
                          {log.batch_code}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-700">{log.file_name}</td>
                        <td className="py-2.5 pr-3 text-slate-600">{log.target_level}</td>
                        <td className="py-2.5 pr-3 font-mono-num text-slate-700">
                          +{log.inserted_count} / {log.skipped_duplicates} / {log.error_count}
                        </td>
                        <td className="py-2.5 pr-3 font-semibold text-slate-700">{log.status}</td>
                        <td className="py-2.5 text-right">
                          {log.status === 'committed' ? (
                            <button
                              type="button"
                              onClick={() => requestRollbackBatch(log)}
                              className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>{isBn ? 'রোলব্যাক' : 'Rollback'}</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || (isBn ? 'নিশ্চিত করুন' : 'Confirm')}
        cancelLabel={isBn ? 'বাতিল করুন' : 'Cancel'}
        tone={confirmState?.tone || 'primary'}
        loading={confirmBusy}
        onConfirm={async () => {
          if (!confirmState) return;
          setConfirmBusy(true);
          try {
            await confirmState.onConfirm();
          } finally {
            setConfirmBusy(false);
            setConfirmState(null);
          }
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
