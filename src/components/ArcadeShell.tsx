import { type ReactNode, useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { playSfx } from '../lib/sound';
import { type NavTab, xpIntoCurrentLevel } from '../types/arcade';
import { PixelCoin, PixelLogoMark } from './PixelSprites';

interface ArcadeShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  isSignedIn: boolean;
  playerName: string;
  xp: number;
  level: number;
  streak: number;
  onAuthAction: () => void;
  onOpenProfile: () => void;
  authLoading: boolean;
  children: ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'home', label: 'World Map' },
  { id: 'lab', label: 'Code Lab' },
  { id: 'quiz', label: 'Quiz Arena' },
  { id: 'badges', label: 'Badges' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

export function ArcadeShell({
  activeTab,
  onSelectTab,
  soundOn,
  onToggleSound,
  isSignedIn,
  playerName,
  xp,
  level,
  streak,
  onAuthAction,
  onOpenProfile,
  authLoading,
  children,
}: ArcadeShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const progress = xpIntoCurrentLevel(xp);

  const handleNav = (id: NavTab) => {
    playSfx('click');
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D17] text-[#F1F5FF]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#0B0D17]/95 backdrop-blur-sm border-b-2 border-[#2C3761]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFD166] focus-visible:outline-offset-4"
          >
            <PixelLogoMark className="w-7 h-7" />
            <span className="font-pixel text-xs sm:text-sm text-[#FFD166] whitespace-nowrap shrink-0">
              PixelAI Arcade
            </span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#38E8A5] border-[#38E8A5]'
                      : 'text-[#CBD5F5] border-transparent hover:text-white hover:border-[#4CC9F0]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                if (isSignedIn) {
                  onOpenProfile();
                } else {
                  onAuthAction();
                }
              }}
              disabled={authLoading}
              className="arcade-btn px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 bg-[#FFD166] text-[#0B0D17] hover:bg-[#FFDD85] disabled:opacity-60 cursor-pointer"
            >
              {authLoading ? 'Loading...' : isSignedIn ? playerName : 'Sign In'}
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setMobileMenuOpen((v) => !v);
              }}
              className="lg:hidden p-2 border-2 border-[#2C3761] bg-[#14192D] text-[#F1F5FF] cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            className="lg:hidden border-t-2 border-[#2C3761] bg-[#14192D] px-4 py-3 flex flex-col gap-1"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`text-left px-3 py-2.5 text-sm font-medium cursor-pointer ${
                    active ? 'bg-[#1C233F] text-[#38E8A5]' : 'text-[#CBD5F5] hover:bg-[#1C233F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Secondary Player HUD Bar (below header to preserve strict 3-zone Top Bar) */}
      <div className="bg-[#111627] border-b border-[#252E52]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
            <span className="font-mono font-semibold text-[#4CC9F0] tabular-nums whitespace-nowrap">
              Level {level}
            </span>
            <div className="flex items-center gap-2 min-w-[160px] sm:min-w-[200px]">
              <PixelCoin className="w-4 h-4" />
              <div className="flex-1 h-2.5 bg-[#0B0D17] border border-[#2C3761] overflow-hidden">
                <div
                  className="h-full bg-[#FFD166] transition-all duration-300"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <span className="font-mono text-xs text-[#FFD166] tabular-nums whitespace-nowrap">
                {xp} XP
              </span>
            </div>
            <span className="text-xs text-[#CBD5F5] font-mono tabular-nums whitespace-nowrap">
              Streak {streak}d
            </span>
            {!isSignedIn && (
              <span className="text-xs text-[#94A3B8] hidden sm:inline whitespace-nowrap">
                Guest progress saved locally
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-[#2C3761] bg-[#14192D] text-[#CBD5F5] hover:text-white hover:border-[#4CC9F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundOn ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#38E8A5]" />
                <span>8-Bit Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#FF5D73]" />
                <span>Sound Off</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>

      {/* Quiet Arcade Footer */}
      <footer className="border-t border-[#252E52] bg-[#0B0D17]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <div className="space-y-1">
            <p>PixelAI Arcade — Interactive AI coding quests and quizzes for curious students.</p>
            <p>
              Designed by{' '}
              <a
                href="https://www.upwork.com/freelancers/~01340671a44db8188a"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FFD166] underline underline-offset-2 hover:text-[#FFF3B0] transition-colors"
              >
                Ayesha Raziq
              </a>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNav('lab')}
              className="hover:text-[#F1F5FF] transition-colors cursor-pointer"
            >
              Code Lab
            </button>
            <button
              type="button"
              onClick={() => handleNav('quiz')}
              className="hover:text-[#F1F5FF] transition-colors cursor-pointer"
            >
              Quiz Arena
            </button>
            <button
              type="button"
              onClick={() => handleNav('leaderboard')}
              className="hover:text-[#F1F5FF] transition-colors cursor-pointer"
            >
              Leaderboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
