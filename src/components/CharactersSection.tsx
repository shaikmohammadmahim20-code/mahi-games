import type { ProtagonistMode, Story } from '../types/game';

interface CharactersSectionProps {
  stories: Story[];
  onPlayAs: (storyId: string, mode: ProtagonistMode) => void;
}

export function CharactersSection({ stories, onPlayAs }: CharactersSectionProps) {
  return (
    <section
      id="characters"
      className="border-t border-[#F5ECE6]/10 bg-[#151115]"
    >
      <div className="mx-auto max-w-[1280px] px-6 py-16 md:px-10 md:py-24">
        <div className="max-w-2xl">
          <p className="text-sm text-[#D4A96A] mb-2">Play Together or Choose Your Lead</p>
          <h2 className="font-display text-balance text-3xl md:text-4xl font-semibold text-[#F5ECE6]">
            Eight Duos Built for Suspense &amp; Chemistry
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#B7A6A0]">
            Every story can be experienced from her perspective, his perspective, or both intertwined.
            Pick any character below to jump directly into their story with tailored scenes.
          </p>
        </div>

        <div className="mt-12 divide-y divide-[#F5ECE6]/10 border-y border-[#F5ECE6]/10">
          {stories.map((story) => (
            <div
              key={story.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8 items-start"
            >
              <div className="lg:col-span-3">
                <p className="text-xs text-[#D4A96A]">{story.storyType}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#F5ECE6]">
                  {story.title}
                </h3>
                <button
                  type="button"
                  onClick={() => onPlayAs(story.id, 'dual')}
                  className="mt-3 border-b border-[#F5ECE6]/30 pb-0.5 text-xs font-medium text-[#E2D4CC] hover:text-[#D4A96A] hover:border-[#D4A96A] transition-colors cursor-pointer"
                >
                  Play Both (Boy &amp; Girl)
                </button>
              </div>

              <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {story.characters.map((char) => {
                  const targetMode: ProtagonistMode = char.gender === 'girl' ? 'her' : 'him';
                  return (
                    <div
                      key={char.name}
                      className="flex flex-col justify-between bg-[#1A1519] p-5 border border-[#F5ECE6]/8"
                    >
                      <div>
                        <p className="text-xs text-[#B7A6A0]">
                          <span>{char.gender === 'girl' ? 'Girl Lead' : 'Boy Lead'}</span>
                          <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                          <span>{char.role}</span>
                        </p>
                        <h4 className="mt-1.5 font-display text-xl font-semibold text-[#F5ECE6]">
                          {char.name}
                        </h4>
                        <p className="mt-2 text-sm text-[#C8B9B2] leading-relaxed">
                          {char.trait}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#F5ECE6]/8 flex items-center justify-between gap-4">
                        <span className="text-xs text-[#8E7D78] truncate">
                          Secret inside story clues
                        </span>
                        <button
                          type="button"
                          onClick={() => onPlayAs(story.id, targetMode)}
                          className="text-xs font-medium text-[#D4A96A] hover:text-[#F5ECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {char.gender === 'girl' ? 'Play as Girl' : 'Play as Boy'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
