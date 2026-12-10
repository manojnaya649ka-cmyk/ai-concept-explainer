import {
  AlertCircle,
  BookMarked,
  BookOpen,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { SavedExplanationItem } from '../types/concept';

interface SavedExplanationsSectionProps {
  items: SavedExplanationItem[];
  activeSavedId: number | null;
  isLoading: boolean;
  deletingId: number | null;
  error: string | null;
  onRefresh: () => void;
  onOpen: (item: SavedExplanationItem) => void;
  onDelete: (id: number) => void;
}

function formatSavedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Saved recently';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function SavedExplanationsSection({
  items,
  activeSavedId,
  isLoading,
  deletingId,
  error,
  onRefresh,
  onOpen,
  onDelete,
}: SavedExplanationsSectionProps) {
  return (
    <section
      id="saved"
      aria-labelledby="saved-explanations-heading"
      className="border-b border-slate-200/80 bg-slate-50/70 py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <BookMarked className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2
                id="saved-explanations-heading"
                className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
              >
                Saved Explanations
              </h2>
            </div>
            <p className="mt-1.5 text-sm text-slate-600">
              {items.length === 1
                ? '1 saved study guide'
                : `${items.length} saved study guides`}{' '}
              <span aria-hidden="true">·</span> Available across your study sessions
            </p>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onRefresh}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh Library</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100/60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {isLoading && items.length === 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              Your saved library is empty
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Generate an explanation or explore a sample study guide below, then click Save Explanation to keep it here for exam review.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const isActive = activeSavedId === item.id;
              const isDeleting = deletingId === item.id;

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.08)] transition-all duration-150 ${
                    isActive
                      ? 'border-purple-400 ring-2 ring-purple-700/10'
                      : 'border-slate-200/90 hover:border-slate-300 hover:shadow-[0_10px_24px_-12px_rgba(15,23,42,0.12)]'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                      <span className="font-semibold text-purple-700">{item.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatSavedDate(item.createdAt)}</span>
                    </div>

                    <h3 className="mt-2 font-display text-base font-semibold text-slate-900 line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
                      {item.simpleDefinition}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => onOpen(item)}
                      className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white hover:bg-slate-800'
                          : 'bg-purple-700 text-white hover:bg-purple-800'
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isActive ? 'Currently Open' : 'Open'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
