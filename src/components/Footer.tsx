import { useState } from 'react';

interface FooterProps {
  onNavigateHome: (sectionId?: string) => void;
  onOpenMiniGames: () => void;
  onOpenHints: () => void;
  onResetAllProgress: () => void;
}

export function Footer({
  onNavigateHome,
  onOpenMiniGames,
  onOpenHints,
  onResetAllProgress,
}: FooterProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <footer className="border-t border-[#F5ECE6]/10 bg-[#0D0A0D]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
        <div>
          <p className="font-display text-xl font-semibold text-[#F5ECE6]">Velvet Clue</p>
          <p className="mt-1 text-xs text-[#8E7D78]">
            Interactive stories and mini-games saved locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#B7A6A0]">
          <button
            type="button"
            onClick={() => onNavigateHome('stories')}
            className="hover:text-[#F5ECE6] transition-colors cursor-pointer"
          >
            Stories
          </button>
          <button
            type="button"
            onClick={onOpenMiniGames}
            className="hover:text-[#F5ECE6] transition-colors cursor-pointer"
          >
            Mini-Games
          </button>
          <button
            type="button"
            onClick={onOpenHints}
            className="hover:text-[#F5ECE6] transition-colors cursor-pointer"
          >
            Hint Board
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('characters')}
            className="hover:text-[#F5ECE6] transition-colors cursor-pointer"
          >
            Characters
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="hover:text-[#C83E5B] transition-colors cursor-pointer"
            >
              Reset Progress
            </button>
          ) : (
            <span className="inline-flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetAllProgress();
                  setConfirmReset(false);
                }}
                className="text-[#C83E5B] font-medium hover:underline cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#B7A6A0] hover:text-[#F5ECE6] cursor-pointer"
              >
                Cancel
              </button>
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
