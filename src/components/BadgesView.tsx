import { useState } from 'react';
import { ACHIEVEMENT_BADGES, TROPHY_BADGE_IMAGE } from '../data/arcadeData';
import { playSfx } from '../lib/sound';
import { PixelBadgeArt } from './PixelSprites';

interface BadgesViewProps {
  unlockedBadges: string[];
}

export function BadgesView({ unlockedBadges }: BadgesViewProps) {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const filtered = ACHIEVEMENT_BADGES.filter((b) => {
    const isUnlocked = unlockedBadges.includes(b.id);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  const percent = Math.round((unlockedBadges.length / ACHIEVEMENT_BADGES.length) * 100);

  return (
    <div className="space-y-6">
      <div className="arcade-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 border-2 border-[#FFD166] bg-[#0B0D17] overflow-hidden shrink-0">
            <img
              src={TROPHY_BADGE_IMAGE}
              alt="Golden arcade trophy achievement icon"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pixel-art"
            />
          </div>
          <div className="space-y-2">
            <h1 className="font-pixel text-lg sm:text-xl text-[#FFD166]">Achievements</h1>
            <p className="text-sm text-[#CBD5F5] max-w-[46ch]">
              Unlock pixel badges by finishing coding quests, scoring high on quizzes, and adding classmates.
            </p>
          </div>
        </div>
        <div className="w-full sm:w-48 space-y-2 shrink-0">
          <div className="flex justify-between text-xs font-mono tabular-nums">
            <span className="text-[#CBD5F5]">
              {unlockedBadges.length}/{ACHIEVEMENT_BADGES.length} Unlocked
            </span>
            <span className="text-[#38E8A5]">{percent}%</span>
          </div>
          <div className="h-3 bg-[#0B0D17] border border-[#2C3761] overflow-hidden">
            <div
              className="h-full bg-[#38E8A5] transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#14192D] border-2 border-[#2C3761]">
        {(['all', 'unlocked', 'locked'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              playSfx('click');
              setFilter(tab);
            }}
            className={`px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              filter === tab
                ? 'bg-[#4CC9F0] text-[#0B0D17]'
                : 'text-[#CBD5F5] hover:text-white'
            }`}
          >
            {tab === 'all' ? 'All Badges' : tab === 'unlocked' ? 'Unlocked' : 'Locked'}
          </button>
        ))}
      </div>

      {/* Badge Grid */}
      {filtered.length === 0 ? (
        <div className="arcade-card p-10 text-center">
          <p className="text-sm text-[#CBD5F5]">
            {filter === 'unlocked'
              ? 'No badges unlocked yet. Complete your first Code Lab quest to earn First Boot!'
              : 'Incredible! You have unlocked every single badge in the arcade.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <article
                key={badge.id}
                className={`arcade-card p-5 flex gap-4 items-start ${
                  unlocked ? 'border-[#FFD166]/60' : 'opacity-80'
                }`}
              >
                <PixelBadgeArt symbol={badge.symbol} unlocked={unlocked} accent={badge.accent} />
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2
                      className={`text-sm font-bold truncate ${
                        unlocked ? 'text-[#FFD166]' : 'text-[#CBD5F5]'
                      }`}
                    >
                      {badge.title}
                    </h2>
                    <span className="text-[11px] font-mono text-[#38E8A5] tabular-nums shrink-0">
                      +{badge.xpBonus} XP
                    </span>
                  </div>
                  <p className="text-xs text-[#CBD5F5] leading-relaxed">{badge.description}</p>
                  <p className="text-[11px] text-[#94A3B8] pt-1">
                    {unlocked ? 'Unlocked' : badge.requirementText}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
