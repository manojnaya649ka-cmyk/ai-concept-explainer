import { useEffect, useState } from 'react';
import { Loader2, LogIn, LogOut, Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';

interface NavbarProps {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  savedCount: number;
  onSelectTopicCta: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Navbar({
  user,
  authReady,
  isSigningIn,
  savedCount,
  onSelectTopicCta,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const userLabel = user?.displayName?.trim() || user?.email?.trim() || 'Student';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-200 ${
        scrolled
          ? 'border-slate-200/90 bg-white/90 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md'
          : 'border-slate-200/70 bg-white/95 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark with clean geometric mark */}
        <a
          href="#home"
          className="group inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-700"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:scale-105"
          >
            <rect x="2" y="4" width="16" height="20" rx="4" fill="#0F172A" />
            <rect x="10" y="4" width="16" height="20" rx="4" fill="#6D28D9" fillOpacity="0.9" />
            <path d="M14 10H22M14 14H20" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
          <span>Conceptly</span>
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#home"
            className="relative py-1.5 transition-colors duration-150 hover:text-slate-900 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-purple-700 after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0"
          >
            Home
          </a>
          <a
            href="#results"
            className="relative py-1.5 transition-colors duration-150 hover:text-slate-900 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-purple-700 after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0"
          >
            Examples
          </a>
          {user && (
            <a
              href="#saved"
              className="relative py-1.5 transition-colors duration-150 hover:text-slate-900 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-purple-700 after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0"
            >
              Saved ({savedCount})
            </a>
          )}
          <a
            href="#about"
            className="relative py-1.5 transition-colors duration-150 hover:text-slate-900 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-purple-700 after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0"
          >
            About
          </a>
        </nav>

        {/* Zone 3: Auth Control + Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {authReady && !user && (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={onSignIn}
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:-translate-y-px hover:bg-slate-800 hover:shadow-sm active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSigningIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Sign in with Google</span>
                </>
              )}
            </button>
          )}

          {authReady && user && (
            <div className="hidden sm:flex items-center gap-2.5">
              <span
                title={user.email ?? userLabel}
                className="max-w-[160px] truncate text-xs font-medium text-slate-600"
              >
                {userLabel}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          )}

          {!authReady && (
            <button
              type="button"
              onClick={onSelectTopicCta}
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:-translate-y-px hover:bg-slate-800 hover:shadow-sm active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Learning
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 shadow-md md:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              Home
            </a>
            <a
              href="#results"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              Examples
            </a>
            {user && (
              <a
                href="#saved"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                Saved ({savedCount})
              </a>
            )}
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              About
            </a>

            {authReady && !user && (
              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white cursor-pointer"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            )}

            {authReady && user && (
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <span className="truncate text-xs font-medium text-slate-600">
                  {userLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
