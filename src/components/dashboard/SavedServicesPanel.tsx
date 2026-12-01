import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { fetchSavedServices, toggleSavedService } from '../../lib/ecosystemRepo';
import type { SavedServiceItem } from '../../types/ecosystem';

export function SavedServicesPanel() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === 'bn';

  const [items, setItems] = useState<SavedServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetchSavedServices(user?.id ?? null);
    setItems(res.data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, [user?.id]);

  const handleRemove = async (item: SavedServiceItem) => {
    await toggleSavedService(user?.id ?? null, {
      item_type: item.item_type,
      item_id: item.item_id,
      item_title_bn: item.item_title_bn,
      item_title_en: item.item_title_en,
      item_route: item.item_route,
    });
    await load();
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <h1 className="font-display text-xl font-bold text-slate-900">
        {bn ? 'সংরক্ষিত সেবা ও প্রিয় তালিকা' : 'Saved Services & Favorites'}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        {bn
          ? 'GRAMVERSE স্থানীয় সেবা এবং Probashi Connect-এর সংরক্ষিত দেশ ও দূতাবাস তালিকা।'
          : 'Your bookmarked GRAMVERSE local services, Probashi countries, and mission entries.'}
      </p>

      {loading ? (
        <div className="mt-6 h-24 animate-pulse rounded-xl bg-slate-100" />
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
          <p>
            {bn
              ? 'এখনো কোনো সেবা বা দেশ সংরক্ষণ করা হয়নি।'
              : 'You have not bookmarked any services or countries yet.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/modules/gramverse/services"
              className="text-xs font-semibold text-[#006A4E] hover:underline"
            >
              {bn ? 'GRAMVERSE সেবা দেখুন →' : 'Browse GRAMVERSE Services →'}
            </Link>
            <Link
              to="/modules/probashi-connect/countries"
              className="text-xs font-semibold text-[#006A4E] hover:underline"
            >
              {bn ? 'Probashi দেশগুলো দেখুন →' : 'Browse Probashi Countries →'}
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono-num text-[11px] uppercase text-slate-500">
                  {item.item_type.replace('_', ' ')}
                </p>
                <p className="font-display mt-0.5 text-sm font-bold text-slate-900">
                  {bn ? item.item_title_bn : item.item_title_en}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={item.item_route || '/'}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] hover:underline"
                >
                  <span>{bn ? 'খুলুন' : 'Open'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void handleRemove(item)}
                  aria-label="Remove favorite"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#F42A41]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
