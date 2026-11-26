import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { campusService } from '../services/campusService';
import type { Category } from '../types/database';

export function CategoriesPage() {
  const { isConfigured, offlinePreview } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canConnect = isConfigured || offlinePreview;

  useEffect(() => {
    let active = true;
    async function load() {
      if (!canConnect) {
        setLoading(false);
        return;
      }
      try {
        const data = await campusService.getCategoriesWithCounts();
        if (active) setCategories(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load categories.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [canConnect]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2F6690]">
          Structured Discovery
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#10243E]">
          Event Categories
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Select any category to view all matching published campus events.
        </p>
      </div>

      {!canConnect ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-950">
          Connect Supabase or enable Offline Preview Mode in the top bar to browse categories.
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/events?category=${encodeURIComponent(cat.id)}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#2F6690]/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${cat.color}18` }}
                  >
                    <CategoryIcon name={cat.icon} color={cat.color} className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-bold text-[#17365D]">
                    {cat.event_count ?? 0} Event{(cat.event_count ?? 0) === 1 ? '' : 's'}
                  </span>
                </div>
                <h2 className="font-display mt-4 text-lg font-bold text-[#10243E] group-hover:text-[#2F6690]">
                  {cat.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {cat.description}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#2F6690]">
                Browse events <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
