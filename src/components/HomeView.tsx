import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Code2, HelpCircle, Trophy } from 'lucide-react';
import { ACHIEVEMENT_BADGES, CODING_QUESTS, HERO_BANNER_IMAGE, QUIZ_DECKS } from '../data/arcadeData';
import { playSfx } from '../lib/sound';
import type { NavTab } from '../types/arcade';

const ARCADE_FAQS: { q: string; a: string }[] = [
  {
    q: 'What is PixelAI Arcade?',
    a: 'PixelAI Arcade is a free dark-mode, retro pixel-art learning platform where school students explore artificial intelligence through 6 interactive coding quests, 4 quiz decks, 12 unlockable badges, 8-bit sound effects, and a live friend leaderboard.',
  },
  {
    q: 'Do students need coding experience to start?',
    a: 'No prior coding experience is needed. Every quest pairs clear Python-style code templates with live sliders, dropdowns, hints, and instant pass-or-miss test output so beginners can learn by experimenting.',
  },
  {
    q: 'What AI topics does PixelAI Arcade teach?',
    a: 'Students practice classification rules, artificial neurons (weights and bias), RGB computer vision, sentiment analysis, robotics decision trees, prompt engineering, and AI safety and ethics.',
  },
  {
    q: 'Is PixelAI Arcade free for schools and coding clubs?',
    a: 'Yes. It is completely free to play right away in guest mode with local progress saving, or with Google Sign-In to sync progress across devices and race classmates on the leaderboard.',
  },
  {
    q: 'How does the friend leaderboard work?',
    a: 'Signed-in players receive a unique 6-character Friend Code to share with classmates. Add a friend’s code to filter the live leaderboard to your own squad, and switch visibility to Private anytime.',
  },
  {
    q: 'How is student privacy protected?',
    a: 'Email addresses and personal preferences stay isolated and are never shown on the public leaderboard. Only an arcade nickname, chosen pixel robot avatar, XP, level, badge count, and quest counts appear when visibility is set to Arcade.',
  },
];

interface HomeViewProps {
  xp: number;
  level: number;
  streak: number;
  completedLessons: string[];
  completedQuizzes: string[];
  unlockedBadges: string[];
  bestQuizScore: number;
  onStartQuest: (questId: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export function HomeView({
  xp,
  level,
  streak,
  completedLessons,
  completedQuizzes,
  unlockedBadges,
  bestQuizScore,
  onStartQuest,
  onNavigate,
}: HomeViewProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const featuredQuests = CODING_QUESTS.slice(0, 3);
  const nextQuests = CODING_QUESTS.slice(3);
  const nextUnfinished =
    CODING_QUESTS.find((q) => !completedLessons.includes(q.id)) ?? CODING_QUESTS[0];
  const overallPercent = Math.round(
    ((completedLessons.length + completedQuizzes.length) /
      (CODING_QUESTS.length + QUIZ_DECKS.length)) *
      100
  );

  return (
    <div className="space-y-10">
      {/* Hero Banner Split — items-stretch so both columns align cleanly */}
      <section className="arcade-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-mono text-[#4CC9F0]">
                Interactive AI Learning Arcade
              </p>
              <h1 className="font-pixel text-xl sm:text-2xl lg:text-[26px] leading-[1.45] text-[#FFD166] [text-wrap:balance]">
                Level up your AI skills one quest at a time.
              </h1>
              <p className="text-sm sm:text-base text-[#CBD5F5] leading-relaxed max-w-[46ch]">
                Code friendly helper robots, test how neural networks think, beat arcade quizzes, and climb the leaderboard with your classmates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  playSfx('start');
                  onStartQuest(nextUnfinished.id);
                }}
                className="arcade-btn px-6 py-3.5 bg-[#38E8A5] text-[#0B0D17] font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>{completedLessons.length === 0 ? 'Start First Quest' : 'Continue Quest'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  onNavigate('quiz');
                }}
                className="arcade-btn px-5 py-3.5 bg-[#1C233F] border-2 border-[#2C3761] text-[#F1F5FF] font-semibold text-sm whitespace-nowrap hover:border-[#4CC9F0] cursor-pointer"
              >
                Play Quiz Arena
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[360px] bg-[#0B0D17] overflow-hidden border-t-2 lg:border-t-0 lg:border-l-2 border-[#2C3761]">
            <img
              src={HERO_BANNER_IMAGE}
              alt="Pixel art school science arcade lab with friendly waving robot and glowing neural network tree"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pixel-art"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D17]/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 text-xs text-[#F1F5FF]">
              <span className="font-mono">
                {CODING_QUESTS.length} Coding Quests · {QUIZ_DECKS.length} Quiz Decks
              </span>
              <span className="font-mono text-[#FFD166] tabular-nums">{overallPercent}% Complete</span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Progress Tracker Strip */}
      <section aria-label="Player progress summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="arcade-card p-5 space-y-1.5">
            <p className="text-xs text-[#94A3B8]">Total XP</p>
            <p className="font-pixel text-lg sm:text-xl text-[#FFD166] tabular-nums">{xp}</p>
            <p className="text-xs text-[#CBD5F5] font-mono tabular-nums">Level {level}</p>
          </div>
          <div className="arcade-card p-5 space-y-1.5">
            <p className="text-xs text-[#94A3B8]">Code Quests</p>
            <p className="font-pixel text-lg sm:text-xl text-[#38E8A5] tabular-nums">
              {completedLessons.length}/{CODING_QUESTS.length}
            </p>
            <p className="text-xs text-[#CBD5F5]">Hands-on AI labs</p>
          </div>
          <div className="arcade-card p-5 space-y-1.5">
            <p className="text-xs text-[#94A3B8]">Quiz Best</p>
            <p className="font-pixel text-lg sm:text-xl text-[#4CC9F0] tabular-nums">
              {bestQuizScore}%
            </p>
            <p className="text-xs text-[#CBD5F5] font-mono tabular-nums">
              {completedQuizzes.length}/{QUIZ_DECKS.length} passed
            </p>
          </div>
          <div className="arcade-card p-5 space-y-1.5">
            <p className="text-xs text-[#94A3B8]">Badges</p>
            <p className="font-pixel text-lg sm:text-xl text-[#A78BFA] tabular-nums">
              {unlockedBadges.length}/{ACHIEVEMENT_BADGES.length}
            </p>
            <p className="text-xs text-[#CBD5F5] font-mono tabular-nums">{streak} day streak</p>
          </div>
        </div>
      </section>

      {/* Featured Pixel-Art World Map Quests */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-pixel text-base sm:text-lg text-[#F1F5FF]">World Map</h2>
            <p className="text-sm text-[#94A3B8] mt-2">
              Pick a mission to practice real AI ideas through live experiments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSfx('click');
              onNavigate('lab');
            }}
            className="text-sm font-medium text-[#4CC9F0] hover:text-white transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            View all quests →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredQuests.map((quest) => {
            const done = completedLessons.includes(quest.id);
            return (
              <article
                key={quest.id}
                className="arcade-card flex flex-col overflow-hidden"
              >
                <div className="aspect-[4/3] bg-[#0B0D17] border-b-2 border-[#2C3761] overflow-hidden relative">
                  {quest.image && (
                    <img
                      src={quest.image}
                      alt={quest.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover pixel-art"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D17]/70 via-transparent to-transparent" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-[#94A3B8]">
                      <span>Stage {quest.order}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{quest.topic}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-mono text-[#FFD166] tabular-nums">{quest.xpReward} XP</span>
                    </p>
                    <h3 className="text-base font-bold text-[#F1F5FF]">{quest.title}</h3>
                    <p className="text-sm text-[#CBD5F5] leading-relaxed">{quest.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      onStartQuest(quest.id);
                    }}
                    className={`arcade-btn w-full py-2.5 px-4 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      done
                        ? 'bg-[#1C233F] border-2 border-[#38E8A5] text-[#38E8A5]'
                        : 'bg-[#4CC9F0] text-[#0B0D17]'
                    }`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Replay Quest</span>
                      </>
                    ) : (
                      <span>Play Quest</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Secondary Quest Track + Quick Arcade Shortcuts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 arcade-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-pixel text-sm sm:text-base text-[#F1F5FF]">More Missions</h2>
            <span className="text-xs font-mono text-[#94A3B8] tabular-nums">Stages 4–6</span>
          </div>
          <div className="divide-y divide-[#252E52]">
            {nextQuests.map((quest) => {
              const done = completedLessons.includes(quest.id);
              return (
                <div
                  key={quest.id}
                  className="py-4 first:pt-2 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#94A3B8]">
                      <span>Stage {quest.order}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{quest.difficulty}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-mono text-[#FFD166] tabular-nums">{quest.xpReward} XP</span>
                    </p>
                    <h3 className="text-sm sm:text-base font-semibold text-[#F1F5FF]">
                      {quest.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      onStartQuest(quest.id);
                    }}
                    className={`arcade-btn px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      done
                        ? 'bg-[#1C233F] border border-[#38E8A5] text-[#38E8A5]'
                        : 'bg-[#1C233F] border border-[#2C3761] text-[#F1F5FF] hover:border-[#4CC9F0]'
                    }`}
                  >
                    {done ? 'Completed' : 'Open Lab'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 arcade-card p-6 space-y-5">
          <h2 className="font-pixel text-sm sm:text-base text-[#F1F5FF]">Quick Play</h2>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                onNavigate('lab');
              }}
              className="arcade-btn w-full p-4 bg-[#1C233F] border-2 border-[#2C3761] hover:border-[#38E8A5] text-left flex items-center gap-4 cursor-pointer"
            >
              <Code2 className="w-6 h-6 text-[#38E8A5] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F1F5FF]">Interactive Code Lab</p>
                <p className="text-xs text-[#94A3B8] mt-0.5">Tune rules, weights, and prompts live</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                onNavigate('quiz');
              }}
              className="arcade-btn w-full p-4 bg-[#1C233F] border-2 border-[#2C3761] hover:border-[#4CC9F0] text-left flex items-center gap-4 cursor-pointer"
            >
              <HelpCircle className="w-6 h-6 text-[#4CC9F0] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F1F5FF]">Quiz Arena</p>
                <p className="text-xs text-[#94A3B8] mt-0.5">Fast retro trivia with instant explanations</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                onNavigate('leaderboard');
              }}
              className="arcade-btn w-full p-4 bg-[#1C233F] border-2 border-[#2C3761] hover:border-[#FFD166] text-left flex items-center gap-4 cursor-pointer"
            >
              <Trophy className="w-6 h-6 text-[#FFD166] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F1F5FF]">Friend Leaderboard</p>
                <p className="text-xs text-[#94A3B8] mt-0.5">Share your code and race classmates</p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* AEO & GEO Learning Overview + FAQ Accordion (matches FAQPage JSON-LD) */}
      <section className="arcade-card p-6 sm:p-8 space-y-6" aria-labelledby="arcade-faq-heading">
        <div className="space-y-2 max-w-[68ch]">
          <h2 id="arcade-faq-heading" className="font-pixel text-sm sm:text-base text-[#FFD166]">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#CBD5F5] leading-relaxed">
            Built for middle school students, high school learners, and coding clubs exploring machine learning, neural networks, computer vision, and responsible AI through hands-on play.
          </p>
        </div>

        <div className="divide-y divide-[#252E52]">
          {ARCADE_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    playSfx('click');
                    setOpenFaq(isOpen ? null : idx);
                  }}
                  className="w-full py-2 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#F1F5FF]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#4CC9F0] shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-sm text-[#CBD5F5] leading-relaxed pb-2 pr-6 max-w-[72ch]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
