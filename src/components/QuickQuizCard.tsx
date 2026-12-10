import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  HelpCircle,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../types/concept';

interface QuickQuizCardProps {
  conceptTitle: string;
  questions: QuizQuestion[];
  isRegeneratingQuiz: boolean;
  quizError: string | null;
  onGenerateQuizAgain: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export function QuickQuizCard({
  conceptTitle,
  questions,
  isRegeneratingQuiz,
  quizError,
  onGenerateQuizAgain,
}: QuickQuizCardProps) {
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setSelectedOptions({});
    setSubmittedQuestions({});
  }, [conceptTitle, questions]);

  const totalCount = questions.length;
  const submittedCount = Object.values(submittedQuestions).filter(Boolean).length;
  const hasAnyInteraction =
    Object.keys(selectedOptions).length > 0 || submittedCount > 0;
  const allSubmitted = totalCount > 0 && submittedCount === totalCount;

  const correctCount = questions.reduce((acc, q, idx) => {
    if (!submittedQuestions[idx]) return acc;
    return acc + (selectedOptions[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  const percentage =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const handleSelectOption = (questionIdx: number, optionIdx: number) => {
    if (submittedQuestions[questionIdx] || isRegeneratingQuiz) return;
    setSelectedOptions((prev) => ({
      ...prev,
      [questionIdx]: optionIdx,
    }));
  };

  const handleSubmitAnswer = (questionIdx: number) => {
    if (selectedOptions[questionIdx] === undefined || isRegeneratingQuiz) return;
    setSubmittedQuestions((prev) => ({
      ...prev,
      [questionIdx]: true,
    }));
  };

  const handleRestartQuiz = () => {
    setSelectedOptions({});
    setSubmittedQuestions({});
  };

  const getScoreFeedback = () => {
    if (percentage === 100) {
      return 'Perfect score! You have a strong grasp of this concept.';
    }
    if (percentage >= 70) {
      return 'Great job! Review any missed explanations above to lock in 100%.';
    }
    return 'Good effort! Skim the Step-by-Step card above and restart the quiz to try again.';
  };

  const progressWidth = totalCount > 0 ? (submittedCount / totalCount) * 100 : 0;

  return (
    <article className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.07),0_1px_3px_0_rgba(15,23,42,0.03)] sm:p-8 lg:col-span-12">
      {/* Quiz Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Quick Quiz
            </h3>
            <p className="text-xs text-slate-500 sm:text-sm">
              Select an answer and submit each of the {totalCount} questions on{' '}
              <span className="font-medium text-slate-700">{conceptTitle}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-slate-600 tabular-nums">
            {submittedCount} of {totalCount} submitted
          </span>

          {hasAnyInteraction && (
            <button
              type="button"
              disabled={isRegeneratingQuiz}
              onClick={handleRestartQuiz}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restart Quiz</span>
            </button>
          )}

          <button
            type="button"
            disabled={isRegeneratingQuiz}
            onClick={onGenerateQuizAgain}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50/70 px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:border-purple-300 hover:bg-purple-100/70 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRegeneratingQuiz ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Generating Quiz...</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Generate Quiz Again</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline Quiz Error Message */}
      {quizError && !isRegeneratingQuiz && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 sm:text-sm"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>{quizError}</span>
        </div>
      )}

      {/* Progress Track */}
      <div
        aria-label="Quiz progress"
        className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-purple-700 transition-all duration-300 ease-out"
          style={{ width: `${progressWidth}%` }}
        />
      </div>

      {/* Questions Grid or Loading Skeleton */}
      {isRegeneratingQuiz ? (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2" aria-busy="true">
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {questions.map((quiz, qIdx) => {
          const chosenIdx = selectedOptions[qIdx];
          const isSubmitted = Boolean(submittedQuestions[qIdx]);
          const isUserCorrect = isSubmitted && chosenIdx === quiz.correctIndex;
          const isOddLastCard =
            totalCount % 2 === 1 && qIdx === totalCount - 1;

          return (
            <div
              key={`${quiz.question}-${qIdx}`}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors duration-150 sm:p-6 ${
                isSubmitted
                  ? isUserCorrect
                    ? 'border-emerald-200 bg-emerald-50/25'
                    : 'border-rose-200 bg-rose-50/25'
                  : 'border-slate-200/90 bg-slate-50/60'
              } ${isOddLastCard ? 'md:col-span-2' : ''}`}
            >
              <div>
                {/* Question Kicker & Status */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-purple-700 tabular-nums">
                    Question {qIdx + 1} of {totalCount}
                  </span>

                  {isSubmitted && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        isUserCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isUserCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Incorrect</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h4 className="mt-2.5 font-display text-sm font-semibold leading-snug text-slate-900 sm:text-base">
                  {quiz.question}
                </h4>

                {/* 4 Answer Options */}
                <div
                  role="radiogroup"
                  aria-label={`Question ${qIdx + 1} options`}
                  className="mt-4 space-y-2.5"
                >
                  {quiz.options.map((option, optIdx) => {
                    const isPicked = chosenIdx === optIdx;
                    const isCorrectOption = optIdx === quiz.correctIndex;

                    let optionStyle =
                      'border-slate-200 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50/40 hover:text-slate-900';
                    let markerStyle =
                      'border-slate-300 bg-white text-slate-600';

                    if (!isSubmitted && isPicked) {
                      optionStyle =
                        'border-purple-600 bg-purple-50/70 text-purple-950 font-medium shadow-2xs';
                      markerStyle =
                        'border-purple-700 bg-purple-700 text-white';
                    }

                    if (isSubmitted) {
                      if (isCorrectOption) {
                        optionStyle =
                          'border-emerald-300 bg-emerald-50 text-emerald-950 font-medium';
                        markerStyle =
                          'border-emerald-600 bg-emerald-600 text-white';
                      } else if (isPicked) {
                        optionStyle =
                          'border-rose-300 bg-rose-50 text-rose-950';
                        markerStyle =
                          'border-rose-600 bg-rose-600 text-white';
                      } else {
                        optionStyle =
                          'border-slate-200/70 bg-white/70 text-slate-400';
                        markerStyle =
                          'border-slate-200 bg-slate-50 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={`${option}-${optIdx}`}
                        type="button"
                        role="radio"
                        aria-checked={isPicked}
                        disabled={isSubmitted}
                        onClick={() => handleSelectOption(qIdx, optIdx)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all duration-150 ${
                          isSubmitted ? 'cursor-default' : 'cursor-pointer'
                        } ${optionStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors ${markerStyle}`}
                          >
                            {OPTION_LABELS[optIdx] ?? optIdx + 1}
                          </span>
                          <span>{option}</span>
                        </div>

                        {isSubmitted && isCorrectOption && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                        )}
                        {isSubmitted && isPicked && !isCorrectOption && (
                          <XCircle
                            className="h-4 w-4 shrink-0 text-rose-700"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Answer Button OR Feedback + Explanation */}
              <div className="mt-4 pt-1">
                {!isSubmitted ? (
                  <button
                    type="button"
                    disabled={chosenIdx === undefined}
                    onClick={() => handleSubmitAnswer(qIdx)}
                    className="inline-flex min-h-[40px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer sm:w-auto"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm"
                  >
                    <p>
                      <span
                        className={`font-semibold ${
                          isUserCorrect ? 'text-emerald-800' : 'text-rose-800'
                        }`}
                      >
                        {isUserCorrect ? 'Correct! ' : 'Incorrect. '}
                      </span>
                      {quiz.explanation}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Final Quiz Score Summary */}
      {allSubmitted && !isRegeneratingQuiz && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="mt-7 flex flex-col justify-between gap-5 rounded-2xl border border-purple-200 bg-gradient-to-r from-slate-900 to-purple-950 p-6 text-white shadow-md sm:flex-row sm:items-center sm:p-7"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-purple-200">
              <Award className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-purple-200">
                Final Quiz Score
              </p>
              <p className="mt-1 font-display text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
                {correctCount} / {totalCount}{' '}
                <span className="text-lg font-medium text-purple-200">
                  ({percentage}%)
                </span>
              </p>
              <p className="mt-1.5 text-sm text-slate-200">{getScoreFeedback()}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRestartQuiz}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-xs transition-all duration-150 hover:bg-purple-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-purple-700" aria-hidden="true" />
            <span>Restart Quiz</span>
          </button>
        </motion.div>
      )}
    </article>
  );
}
