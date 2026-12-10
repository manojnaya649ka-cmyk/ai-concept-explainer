import type { FormEvent, RefObject } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { EXAMPLE_TOPICS, SUBJECT_OPTIONS } from '../data/sampleExplanations';
import type { DifficultyLevel, SubjectOption } from '../types/concept';

const DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
export const MAX_TOPIC_LENGTH = 200;

interface TopicExplorerProps {
  topic: string;
  difficulty: DifficultyLevel;
  subject: SubjectOption;
  activeExampleTopic: string | null;
  validationError: string | null;
  isLoading: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onTopicChange: (value: string) => void;
  onDifficultyChange: (level: DifficultyLevel) => void;
  onSubjectChange: (subject: SubjectOption) => void;
  onSubmit: (e: FormEvent) => void;
  onClearTopic: () => void;
  onSelectExample: (
    topicLabel: string,
    subject: Exclude<SubjectOption, ''>,
  ) => void;
}

export function TopicExplorer({
  topic,
  difficulty,
  subject,
  activeExampleTopic,
  validationError,
  isLoading,
  inputRef,
  onTopicChange,
  onDifficultyChange,
  onSubjectChange,
  onSubmit,
  onClearTopic,
  onSelectExample,
}: TopicExplorerProps) {
  const charCount = topic.length;

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-14 pb-16 sm:pt-20 sm:pb-20"
    >
      {/* Subtle EdTech SaaS Canvas Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(109,40,217,0.07),transparent_55%),radial-gradient(circle_at_85%_20%,rgba(15,23,42,0.04),transparent_45%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,#000_40%,transparent_100%)]"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold tracking-wide text-purple-700">
            Built for School &amp; College Study
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.35rem,4.6vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-slate-900 text-balance">
            Understand Any Concept, Simply
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Turn dense textbook chapters into crystal-clear intuition, step-by-step breakdowns, worked examples, and quick self-checks tailored to your study level.
          </p>
        </div>

        {/* Elevated Interactive Workspace Card */}
        <form
          onSubmit={onSubmit}
          noValidate
          className="mx-auto mt-10 max-w-4xl rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_16px_44px_-16px_rgba(15,23,42,0.12),0_2px_8px_-2px_rgba(15,23,42,0.04)] transition-shadow duration-200 focus-within:border-purple-300/90 focus-within:shadow-[0_20px_50px_-16px_rgba(91,33,182,0.14),0_4px_12px_-2px_rgba(15,23,42,0.05)] sm:p-7"
        >
          <div>
            <label htmlFor="concept-topic-input" className="sr-only">
              Academic concept or topic
            </label>
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
              />
              <input
                ref={inputRef}
                id="concept-topic-input"
                type="text"
                value={topic}
                onChange={(e) => onTopicChange(e.target.value)}
                placeholder="What do you want to understand today?"
                maxLength={MAX_TOPIC_LENGTH}
                aria-invalid={Boolean(validationError)}
                aria-describedby={
                  validationError ? 'topic-validation-error' : 'topic-char-count'
                }
                className={`min-h-[58px] w-full rounded-2xl border bg-slate-50/75 py-3.5 pr-11 pl-12 text-base text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:bg-white focus:outline-none focus:ring-4 sm:text-lg ${
                  validationError
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                    : 'border-slate-200 hover:border-slate-300 focus:border-purple-700 focus:ring-purple-700/10'
                }`}
              />
              {topic && (
                <button
                  type="button"
                  onClick={() => {
                    onTopicChange('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear topic input"
                  className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Inline Validation Message & Character Counter */}
            <div className="mt-2 flex items-center justify-between gap-4 px-1">
              <div className="min-h-[20px]">
                {validationError && (
                  <p
                    id="topic-validation-error"
                    role="alert"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{validationError}</span>
                  </p>
                )}
              </div>
              <span
                id="topic-char-count"
                className={`text-xs tabular-nums ${
                  charCount >= MAX_TOPIC_LENGTH
                    ? 'font-medium text-amber-700'
                    : 'text-slate-400'
                }`}
              >
                {charCount} / {MAX_TOPIC_LENGTH}
              </span>
            </div>
          </div>

          {/* Controls Row: Difficulty + Optional Subject + Explain Concept Button */}
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {/* Difficulty Segmented Control */}
              <div>
                <span
                  id="difficulty-label"
                  className="mb-2 block text-xs font-semibold text-slate-500"
                >
                  Difficulty Level
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="difficulty-label"
                  className="inline-flex w-full rounded-xl border border-slate-200/90 bg-slate-100/90 p-1 sm:w-auto"
                >
                  {DIFFICULTIES.map((level) => {
                    const isSelected = difficulty === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onDifficultyChange(level)}
                        className={`min-h-[40px] flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer sm:flex-initial ${
                          isSelected
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Subject Dropdown */}
              <div className="min-w-[215px]">
                <label
                  htmlFor="subject-select"
                  className="mb-2 block text-xs font-semibold text-slate-500"
                >
                  Subject (Optional)
                </label>
                <div className="relative">
                  <BookOpen
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    id="subject-select"
                    value={subject}
                    onChange={(e) => onSubjectChange(e.target.value as SubjectOption)}
                    className="min-h-[48px] w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-10 text-sm font-medium text-slate-700 shadow-2xs transition-all duration-150 hover:border-slate-300 focus:border-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-700/10 cursor-pointer"
                  >
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Form Action Buttons: Clear Topic + Explain Concept */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                disabled={isLoading}
                onClick={onClearTopic}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-2xs transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear Topic
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-purple-700 px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(109,40,217,0.45)] transition-all duration-150 hover:-translate-y-px hover:bg-purple-800 hover:shadow-[0_8px_22px_-4px_rgba(109,40,217,0.55)] active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-purple-400 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Creating your explanation...</span>
                  </>
                ) : (
                  <>
                    <span>Explain Concept</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Example Topic Buttons */}
        <div className="mx-auto mt-7 max-w-4xl">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="mr-1 text-xs font-medium text-slate-500">
              Try an example:
            </span>
            {EXAMPLE_TOPICS.map((item) => {
              const isActive =
                activeExampleTopic?.toLowerCase() === item.label.toLowerCase();
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onSelectExample(item.label, item.subject)}
                  className={`min-h-[40px] rounded-xl border px-4 py-2 text-sm font-medium transition-all duration-150 hover:-translate-y-px whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-purple-300 bg-purple-50 text-purple-900 shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 hover:shadow-xs'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
