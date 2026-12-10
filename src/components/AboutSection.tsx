import { useState } from 'react';
import { BookOpenCheck } from 'lucide-react';

export function AboutSection() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="about"
      className="border-t border-slate-200/80 bg-white py-16 sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Educational Illustration */}
          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-50 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.1)]">
              {!imageFailed ? (
                <img
                  src="/src/assets/images/conceptly_learning_diagram_1796623463705.jpg"
                  alt="Geometric diagram illustrating interconnected academic concepts across science and computer science"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-purple-50 p-8 text-center">
                  <BookOpenCheck className="h-10 w-10 text-purple-700" aria-hidden="true" />
                  <p className="mt-3 font-display text-base font-semibold text-slate-900">
                    Structured Concept Mapping
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* About Narrative */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-semibold tracking-wide text-purple-700">
              About Conceptly
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
              Built to turn confusion into clarity before your next exam
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Textbooks often jump straight into formal definitions before giving you a mental model. Conceptly pairs structured study frameworks with Gemini AI so school and college students can learn at their exact depth—from intuitive everyday analogies to rigorous systems and mathematical details.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200/80 pt-7 sm:grid-cols-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  01. Level-Matched
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Switch smoothly between Beginner, Intermediate, and Advanced depth.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  02. Worked Examples
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Inspect step traces, code snippets, and schema models side by side.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  03. Active Recall
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Verify your understanding right away with quick-check questions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
