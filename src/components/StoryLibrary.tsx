import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { STORY_TYPES } from '../data/stories';
import type { Story, StoryProgress, StoryType } from '../types/game';
import { ImageWithFallback } from './ImageWithFallback';

interface StoryLibraryProps {
  stories: Story[];
  progressMap: Record<string, StoryProgress>;
  onPlayStory: (storyId: string) => void;
  onInspectStoryHints: (storyType: StoryType) => void;
}

export function StoryLibrary({
  stories,
  progressMap,
  onPlayStory,
  onInspectStoryHints,
}: StoryLibraryProps) {
  const [selectedType, setSelectedType] = useState<'All Stories' | StoryType>('All Stories');

  const filtered =
    selectedType === 'All Stories'
      ? stories
      : stories.filter((story) => story.storyType === selectedType);

  return (
    <section
      id="stories"
      className="mx-auto max-w-[1280px] px-6 py-16 md:px-10 md:py-24"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-[#F5ECE6]/10 pb-8">
        <div>
          <p className="text-sm text-[#D4A96A] mb-2">Choose Your Story Type</p>
          <h2 className="font-display text-balance text-3xl md:text-4xl font-semibold text-[#F5ECE6]">
            Eight Midnight Chapters
          </h2>
        </div>

        {/* Interactive story type filter tabs */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter stories by genre"
        >
          {STORY_TYPES.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedType(type)}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 rounded-sm cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#F5ECE6] text-[#110E11]'
                    : 'bg-[#1A1519] text-[#B7A6A0] hover:text-[#F5ECE6] hover:bg-[#231D22]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
        {filtered.map((story) => {
          const progress = progressMap[story.id];
          const discovered = progress?.discoveredHintIds.length ?? 0;
          const checked = progress?.checkedHintIds.length ?? 0;
          const totalHints = story.hints.length;
          const totalEndings = Object.keys(story.endings).length;
          const unlockedEndings = progress?.unlockedEndingIds.length ?? 0;
          const hasStarted = Boolean(progress);

          return (
            <article
              key={story.id}
              className="group flex flex-col border border-[#F5ECE6]/10 bg-[#1A1519] transition-colors hover:border-[#D4A96A]/40"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <ImageWithFallback
                  src={story.coverImage}
                  alt={story.title}
                  fallbackGradient={story.fallbackGradient}
                  fallbackTitle={story.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1A1519] via-[#1A1519]/25 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-1 flex-col p-6 md:p-7">
                <p className="text-xs text-[#D4A96A]">
                  <span>{story.storyType}</span>
                  <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                  <span className="text-[#B7A6A0]">{story.setting}</span>
                  <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                  <span className="text-[#B7A6A0]">{story.duration}</span>
                </p>

                <h3 className="mt-2.5 font-display text-2xl md:text-3xl font-semibold text-[#F5ECE6]">
                  {story.title}
                </h3>

                <p className="mt-2 text-sm font-medium text-[#E2D4CC]">
                  {story.tagline}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#B7A6A0]">
                  {story.synopsis}
                </p>

                <div className="mt-6 pt-5 border-t border-[#F5ECE6]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#B7A6A0]">
                  <span className="font-mono tabular-nums">
                    {checked}/{totalHints} hints checked
                    <span aria-hidden="true" className="mx-2 text-[#8E7D78]">·</span>
                    {discovered} found
                  </span>
                  <span className="font-mono tabular-nums">
                    {unlockedEndings}/{totalEndings} endings
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => onPlayStory(story.id)}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-5 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{hasStarted && !progress?.completed ? 'Continue Story' : progress?.completed ? 'Replay Story' : 'Play Story'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectStoryHints(story.storyType)}
                    className="border-b border-[#F5ECE6]/30 pb-0.5 text-sm font-medium text-[#E2D4CC] hover:text-[#D4A96A] hover:border-[#D4A96A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Check {story.hints.length} Hints
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
