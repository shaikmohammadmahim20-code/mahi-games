import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ActiveView } from '../types/game';

interface HeaderProps {
  activeView: ActiveView;
  hasActiveSave: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onOpenMiniGames: () => void;
  onOpenHints: () => void;
  onPrimaryAction: () => void;
}

export function Header({
  activeView,
  hasActiveSave,
  onNavigateHome,
  onOpenMiniGames,
  onOpenHints,
  onPrimaryAction,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; active: boolean; onClick: () => void }[] = [
    {
      label: 'Stories',
      active: activeView === 'home',
      onClick: () => {
        setMobileOpen(false);
        onNavigateHome('stories');
      },
    },
    {
      label: 'Mini-Games',
      active: activeView === 'minigames',
      onClick: () => {
        setMobileOpen(false);
        onOpenMiniGames();
      },
    },
    {
      label: 'Hint Board',
      active: activeView === 'hints',
      onClick: () => {
        setMobileOpen(false);
        onOpenHints();
      },
    },
    {
      label: 'Characters',
      active: false,
      onClick: () => {
        setMobileOpen(false);
        onNavigateHome('characters');
      },
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5ECE6]/10 bg-[#110E11]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 md:px-10">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigateHome()}
          className="font-display text-2xl font-semibold tracking-tight text-[#F5ECE6] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#D4A96A] transition-colors"
        >
          Velvet Clue
        </button>

        {/* Zone 2: 4 single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`relative text-sm font-medium whitespace-nowrap shrink-0 py-1 cursor-pointer transition-colors ${
                item.active
                  ? 'text-[#F5ECE6]'
                  : 'text-[#B7A6A0] hover:text-[#F5ECE6]'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute inset-x-0 -bottom-0.5 h-px bg-[#D4A96A]" />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[#C83E5B] px-5 py-2 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasActiveSave ? 'Resume Story' : 'Play Now'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center p-2 text-[#F5ECE6] hover:text-[#D4A96A] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#F5ECE6]/10 bg-[#1A1519] px-6 py-4">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`text-left py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                  item.active ? 'text-[#D4A96A]' : 'text-[#F5ECE6]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPrimaryAction();
              }}
              className="mt-3 w-full rounded-sm bg-[#C83E5B] px-5 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
            >
              {hasActiveSave ? 'Resume Story' : 'Play Now'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
