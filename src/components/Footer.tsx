export function Footer() {
  return (
    <footer className="border-t border-slate-200/90 bg-slate-50 py-11">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            Conceptly
          </span>
          <p className="mt-1 text-xs text-slate-500">
            AI Concept Explainer for school and college learners.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="#home" className="transition-colors hover:text-slate-900">
            Home
          </a>
          <a href="#results" className="transition-colors hover:text-slate-900">
            Examples
          </a>
          <a href="#about" className="transition-colors hover:text-slate-900">
            About
          </a>
        </nav>
      </div>
    </footer>
  );
}
