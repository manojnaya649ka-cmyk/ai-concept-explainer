import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  Feather,
  Info,
  KeyRound,
  Lightbulb,
  ListChecks,
  Loader2,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type { ConceptExplanation } from '../types/concept';
import { formatExplanationForCopy } from '../utils/formatExplanationText';
import { QuickQuizCard } from './QuickQuizCard';

interface ExplanationResultsProps {
  explanation: ConceptExplanation | null;
  isLoading: boolean;
  loadingLabel: string;
  isGeneratingExample: boolean;
  isRegeneratingQuiz: boolean;
  isSaving: boolean;
  isSavedCurrent: boolean;
  isAuthenticated: boolean;
  error: string | null;
  exampleError: string | null;
  quizError: string | null;
  saveError: string | null;
  hasSampleFallback: boolean;
  onExplainMoreSimply: () => void;
  onGiveAnotherExample: () => void;
  onGenerateQuizAgain: () => void;
  onRegenerateWithAi: () => void;
  onSaveExplanation: () => void;
  onUseSampleFallback: () => void;
  onExploreTopic: (nextTopic: string) => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted iframe/browser clipboard permissions
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ExplanationResults({
  explanation,
  isLoading,
  loadingLabel,
  isGeneratingExample,
  isRegeneratingQuiz,
  isSaving,
  isSavedCurrent,
  isAuthenticated,
  error,
  exampleError,
  quizError,
  saveError,
  hasSampleFallback,
  onExplainMoreSimply,
  onGiveAnotherExample,
  onGenerateQuizAgain,
  onRegenerateWithAi,
  onSaveExplanation,
  onUseSampleFallback,
  onExploreTopic,
}: ExplanationResultsProps) {
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'helpful' | 'not_helpful' | null>(null);

  useEffect(() => {
    setCopiedSnippet(false);
    setCopiedAll(false);
    setCopyError(null);
    setFeedback(null);
  }, [explanation]);

  const handleCopySnippet = async (text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 1800);
    } else {
      setCopiedSnippet(false);
    }
  };

  const handleCopyFullExplanation = async () => {
    if (!explanation) return;
    setCopyError(null);
    const formatted = formatExplanationForCopy(explanation);
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2200);
    } else {
      setCopyError('Could not access clipboard. Please copy manually.');
    }
  };

  return (
    <section
      id="results"
      aria-live="polite"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8"
    >
      {/* Friendly Error State */}
      {error && !isLoading && (
        <div
          role="alert"
          className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/85 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-700"
            />
            <div>
              <h3 className="font-display text-sm font-semibold text-rose-900">
                Could not create explanation
              </h3>
              <p className="mt-1 text-sm text-rose-800">{error}</p>
            </div>
          </div>

          {hasSampleFallback && (
            <button
              type="button"
              onClick={onUseSampleFallback}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-medium text-rose-900 shadow-2xs transition-colors hover:bg-rose-100/60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Sample Explanation
            </button>
          )}
        </div>
      )}

      {/* Loading Animation */}
      {isLoading && (
        <div aria-busy="true" className="space-y-7">
          <div className="flex flex-col items-center justify-center rounded-3xl border border-purple-200/80 bg-white px-6 py-10 text-center shadow-[0_12px_36px_-14px_rgba(91,33,182,0.14)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-700">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-slate-900">
              {loadingLabel}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              Structuring a clear definition, real-life analogy, step-by-step guide, worked example, and quiz questions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-44 animate-pulse rounded-3xl border border-slate-200 bg-white lg:col-span-6" />
            <div className="h-44 animate-pulse rounded-3xl border border-slate-200 bg-white lg:col-span-6" />
            <div className="h-64 animate-pulse rounded-3xl border border-slate-200 bg-white lg:col-span-7" />
            <div className="h-64 animate-pulse rounded-3xl border border-slate-200 bg-white lg:col-span-5" />
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !explanation && !error && (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-[0_8px_28px_-12px_rgba(15,23,42,0.06)]">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Ready when you are
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Type any academic topic above or pick one of the four example topics to view a structured study guide.
          </p>
        </div>
      )}

      {/* Active Explanation Cards */}
      {!isLoading && explanation && (
        <motion.div
          key={`${explanation.title}-${explanation.difficulty}-${explanation.source}-${explanation.simpleDefinition.slice(0, 32)}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Results Header: Title + Unboxed Metadata + Action Buttons */}
          <div className="flex flex-col justify-between gap-5 border-b border-slate-200/90 pb-7 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span className="font-semibold text-purple-700">{explanation.subject}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-700">{explanation.difficulty} Level</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{explanation.readTimeMinutes} min read</span>
                <span aria-hidden="true">·</span>
                <span>
                  {explanation.source === 'gemini'
                    ? 'Generated with Gemini AI'
                    : 'Sample Study Guide'}
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {explanation.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isSaving || (isAuthenticated && isSavedCurrent)}
                onClick={onSaveExplanation}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold shadow-2xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default ${
                  isAuthenticated && isSavedCurrent
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-800 hover:-translate-y-px hover:border-purple-300 hover:bg-purple-50/50 hover:text-purple-900 hover:shadow-xs disabled:opacity-60'
                }`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-purple-700" aria-hidden="true" />
                    <span>Saving...</span>
                  </>
                ) : isAuthenticated && isSavedCurrent ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4 text-purple-700" aria-hidden="true" />
                    <span>Save Explanation</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyFullExplanation}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-all duration-150 hover:-translate-y-px hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 hover:shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedAll ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-800">Copied Explanation!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>Copy Explanation</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onExplainMoreSimply}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50/70 px-4 py-2 text-sm font-semibold text-purple-900 shadow-2xs transition-all duration-150 hover:-translate-y-px hover:border-purple-300 hover:bg-purple-100/70 hover:shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Feather className="h-4 w-4 text-purple-700" aria-hidden="true" />
                <span>Explain More Simply</span>
              </button>

              <button
                type="button"
                onClick={onRegenerateWithAi}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-all duration-150 hover:-translate-y-px hover:border-purple-300 hover:bg-purple-50/50 hover:text-purple-900 hover:shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4 text-purple-700" aria-hidden="true" />
                <span>
                  {explanation.source === 'sample'
                    ? 'Ask Gemini AI Instead'
                    : 'Regenerate'}
                </span>
              </button>
            </div>
          </div>

          {(copyError || saveError) && (
            <p role="alert" className="mt-3 text-xs font-medium text-rose-700">
              {saveError || copyError}
            </p>
          )}

          {/* Separate Attractive Cards Grid */}
          <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
            {/* Card 1: Simple Definition */}
            <article className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.07),0_1px_3px_0_rgba(15,23,42,0.03)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.1)] sm:p-8 lg:col-span-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Simple Definition
                </h3>
              </div>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {explanation.simpleDefinition}
              </p>
            </article>

            {/* Card 2: Why It Matters */}
            <article className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.07),0_1px_3px_0_rgba(15,23,42,0.03)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.1)] sm:p-8 lg:col-span-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Why It Matters
                </h3>
              </div>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {explanation.whyItMatters}
              </p>
            </article>

            {/* Card 3: Real-Life Analogy */}
            <article className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.07),0_1px_3px_0_rgba(15,23,42,0.03)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.1)] sm:p-8 lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Real-Life Analogy
                </h3>
              </div>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {explanation.realLifeAnalogy}
              </p>
            </article>

            {/* Card 4: Step-by-Step Explanation */}
            <article className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.07),0_1px_3px_0_rgba(15,23,42,0.03)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.1)] sm:p-8 lg:col-span-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                  <ListChecks className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Step-by-Step Explanation
                </h3>
              </div>

              <ol className="mt-5 divide-y divide-slate-100">
                {explanation.stepByStep.map((step, index) => (
                  <li key={`${step.stepTitle}-${index}`} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-semibold text-purple-700 tabular-nums shrink-0">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      <div>
                        <h4 className="font-display text-sm font-semibold text-slate-900">
                          {step.stepTitle}
                        </h4>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </article>

            {/* Card 5: Worked Example with Give Another Example button */}
            <article className="flex flex-col rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.07),0_1px_3px_0_rgba(15,23,42,0.03)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.1)] sm:p-8 lg:col-span-7">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-purple-700">
                      Worked Example
                    </p>
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {explanation.workedExample.title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingExample}
                  onClick={onGiveAnotherExample}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-purple-300 hover:bg-purple-50 hover:text-purple-900 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isGeneratingExample ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Generating example...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Give Another Example</span>
                    </>
                  )}
                </button>
              </div>

              {exampleError && !isGeneratingExample && (
                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                  <span>{exampleError}</span>
                </div>
              )}

              {isGeneratingExample ? (
                <div className="mt-5 space-y-3" aria-busy="true">
                  <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="mt-3 h-36 animate-pulse rounded-2xl bg-slate-900/10" />
                </div>
              ) : (
                <>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {explanation.workedExample.description}
                  </p>

                  {explanation.workedExample.snippet && (
                    <div className="mt-6 overflow-hidden rounded-2xl bg-slate-900 text-slate-100 shadow-inner">
                      <div className="flex items-center justify-between border-b border-slate-800/90 px-4 py-3">
                        <span className="font-mono text-xs font-medium text-slate-300">
                          {explanation.workedExample.snippetLabel || 'Worked Walkthrough'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopySnippet(explanation.workedExample.snippet ?? '')
                          }
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
                        >
                          {copiedSnippet ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-5 text-xs leading-relaxed text-slate-100 sm:text-sm">
                        <code>{explanation.workedExample.snippet}</code>
                      </pre>
                    </div>
                  )}
                </>
              )}
            </article>

            {/* Card 6 & 7 Stack: Key Points + Short Recap */}
            <div className="flex flex-col gap-7 lg:col-span-5">
              {/* Card 6: Key Points */}
              <article className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.07),0_1px_3px_0_rgba(15,23,42,0.03)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.1)] sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Key Points
                  </h3>
                </div>
                <ul className="mt-4 space-y-3">
                  {explanation.keyPoints.map((point, idx) => (
                    <li
                      key={`${point}-${idx}`}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-purple-700"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>

              {/* Card 7: Short Recap */}
              <article className="flex-1 rounded-3xl border border-slate-200/90 bg-slate-900 p-7 text-white shadow-[0_10px_30px_-12px_rgba(15,23,42,0.28)] sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-purple-300">
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Short Recap
                  </h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-slate-200">
                  {explanation.shortRecap}
                </p>
              </article>
            </div>

            {/* Card 8: Interactive Quick Quiz */}
            <QuickQuizCard
              conceptTitle={explanation.title}
              questions={explanation.quizQuestions}
              isRegeneratingQuiz={isRegeneratingQuiz}
              quizError={quizError}
              onGenerateQuizAgain={onGenerateQuizAgain}
            />
          </div>

          {/* Next Concepts Strip */}
          {explanation.nextTopics.length > 0 && (
            <div className="mt-7 flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white px-7 py-5 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.06)] sm:flex-row sm:items-center sm:justify-between">
              <span className="font-display text-sm font-semibold text-slate-900">
                Continue Exploring
              </span>
              <div className="flex flex-wrap gap-2.5">
                {explanation.nextTopics.map((nextTopic) => (
                  <button
                    key={nextTopic}
                    type="button"
                    onClick={() => onExploreTopic(nextTopic)}
                    className="group inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2 text-sm font-medium text-slate-800 transition-all duration-150 hover:-translate-y-px hover:border-purple-300 hover:bg-purple-50 hover:text-purple-900 hover:shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{nextTopic}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-purple-700"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Helpful / Not Helpful Feedback + AI Disclaimer */}
          <div className="mt-7 flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white px-7 py-5 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.05)] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-slate-700">
                Was this explanation helpful?
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={feedback === 'helpful'}
                  onClick={() => setFeedback('helpful')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    feedback === 'helpful'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Helpful</span>
                </button>

                <button
                  type="button"
                  aria-pressed={feedback === 'not_helpful'}
                  onClick={() => setFeedback('not_helpful')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    feedback === 'not_helpful'
                      ? 'border-rose-300 bg-rose-50 text-rose-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Not Helpful</span>
                </button>
              </div>

              {feedback !== null && (
                <span className="text-xs font-medium text-purple-700">
                  {feedback === 'helpful'
                    ? 'Thanks for the feedback! Glad it helped.'
                    : 'Thanks for letting us know—try "Explain More Simply" above.'}
                </span>
              )}
            </div>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              AI-generated educational content may occasionally contain inaccuracies. Always double-check formulas, definitions, and code against your course materials.
            </span>
          </p>
        </motion.div>
      )}
    </section>
  );
}
