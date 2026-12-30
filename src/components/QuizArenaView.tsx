import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_DECKS, TROPHY_BADGE_IMAGE } from '../data/arcadeData';
import { playSfx } from '../lib/sound';
import type { QuizDeck } from '../types/arcade';

interface QuizArenaViewProps {
  completedQuizzes: string[];
  onFinishQuiz: (deck: QuizDeck, scorePercent: number, passed: boolean) => void;
}

type ArenaMode = 'MENU' | 'PLAYING' | 'SUMMARY';

export function QuizArenaView({ completedQuizzes, onFinishQuiz }: QuizArenaViewProps) {
  const [mode, setMode] = useState<ArenaMode>('MENU');
  const [activeDeck, setActiveDeck] = useState<QuizDeck | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);

  const startDeck = (deck: QuizDeck) => {
    playSfx('start');
    setActiveDeck(deck);
    setQIndex(0);
    setSelectedChoice(null);
    setCorrectCount(0);
    setStreak(0);
    setMode('PLAYING');
  };

  const handlePickAnswer = (idx: number) => {
    if (!activeDeck || selectedChoice !== null) return;
    const question = activeDeck.questions[qIndex];
    setSelectedChoice(idx);
    if (idx === question.correctIndex) {
      playSfx('correct');
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      playSfx('wrong');
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (!activeDeck) return;
    playSfx('click');
    if (qIndex + 1 < activeDeck.questions.length) {
      setQIndex((i) => i + 1);
      setSelectedChoice(null);
    } else {
      const scorePercent = Math.round((correctCount / activeDeck.questions.length) * 100);
      const passed = scorePercent >= activeDeck.passPercent;
      if (passed) {
        playSfx('levelUp');
      }
      onFinishQuiz(activeDeck, scorePercent, passed);
      setMode('SUMMARY');
    }
  };

  // Keyboard shortcuts 1-4 while playing
  useEffect(() => {
    if (mode !== 'PLAYING' || !activeDeck) return;
    const onKey = (e: KeyboardEvent) => {
      if (selectedChoice === null && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < activeDeck.questions[qIndex].options.length) {
          handlePickAnswer(idx);
        }
      } else if (selectedChoice !== null && e.key === 'Enter') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (mode === 'PLAYING' && activeDeck) {
    const q = activeDeck.questions[qIndex];
    const isAnswered = selectedChoice !== null;
    const isCorrect = selectedChoice === q.correctIndex;
    const progressPct = Math.round(((qIndex + (isAnswered ? 1 : 0)) / activeDeck.questions.length) * 100);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
              {activeDeck.title} · Question {qIndex + 1} of {activeDeck.questions.length}
            </p>
            <div className="w-48 sm:w-64 h-2.5 bg-[#14192D] border border-[#2C3761] mt-2 overflow-hidden">
              <div className="h-full bg-[#4CC9F0] transition-all duration-300" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-[#FFD166] tabular-nums">
              Combo {streak}x
            </span>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setMode('MENU');
              }}
              className="text-xs text-[#94A3B8] hover:text-[#F1F5FF] cursor-pointer"
            >
              Exit Quiz
            </button>
          </div>
        </div>

        <div className="arcade-card p-6 sm:p-8 space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-[#F1F5FF] leading-snug">{q.prompt}</h2>

          {q.codeSnippet && (
            <pre className="bg-[#0B0D17] border-2 border-[#2C3761] p-4 font-mono text-sm text-[#4CC9F0] overflow-x-auto">
              {q.codeSnippet}
            </pre>
          )}

          <div className="grid grid-cols-1 gap-3">
            {q.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isPicked = selectedChoice === idx;
              const isRight = idx === q.correctIndex;
              let styleClass =
                'bg-[#1C233F] border-[#2C3761] text-[#F1F5FF] hover:border-[#4CC9F0]';
              if (isAnswered) {
                if (isRight) {
                  styleClass = 'bg-[#122E27] border-[#38E8A5] text-[#38E8A5]';
                } else if (isPicked && !isRight) {
                  styleClass = 'bg-[#2E1622] border-[#FF5D73] text-[#FF5D73]';
                } else {
                  styleClass = 'bg-[#14192D] border-[#252E52] text-[#64748B]';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handlePickAnswer(idx)}
                  className={`arcade-btn w-full p-4 border-2 text-left flex items-center justify-between gap-4 disabled:cursor-default cursor-pointer ${styleClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs px-2 py-1 bg-[#0B0D17] border border-current shrink-0">
                      {letter}
                    </span>
                    <span className="text-sm sm:text-base font-medium">{opt}</span>
                  </div>
                  {isAnswered && isRight && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                  {isAnswered && isPicked && !isRight && <XCircle className="w-5 h-5 shrink-0" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="pt-2 space-y-4">
              <div
                className={`p-4 border text-sm leading-relaxed ${
                  isCorrect
                    ? 'bg-[#122E27]/60 border-[#38E8A5]/60 text-[#D9FFF0]'
                    : 'bg-[#2E1622]/60 border-[#FF5D73]/60 text-[#FFE1E6]'
                }`}
              >
                <p className="font-semibold mb-1">{isCorrect ? 'Correct!' : 'Not quite right'}</p>
                <p>{q.explanation}</p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="arcade-btn px-6 py-3 bg-[#FFD166] text-[#0B0D17] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {qIndex + 1 < activeDeck.questions.length ? 'Next Question' : 'See Final Score'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'SUMMARY' && activeDeck) {
    const scorePercent = Math.round((correctCount / activeDeck.questions.length) * 100);
    const passed = scorePercent >= activeDeck.passPercent;

    return (
      <div className="max-w-xl mx-auto arcade-card p-8 text-center space-y-6">
        <div className="w-24 h-24 mx-auto border-2 border-[#FFD166] bg-[#0B0D17] overflow-hidden">
          <img
            src={TROPHY_BADGE_IMAGE}
            alt="Golden pixel arcade trophy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover pixel-art"
          />
        </div>
        <div className="space-y-2">
          <h2 className="font-pixel text-lg text-[#FFD166]">
            {passed ? 'Stage Cleared!' : 'Good Try!'}
          </h2>
          <p className="text-sm text-[#CBD5F5]">{activeDeck.title}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 bg-[#0B0D17] border-2 border-[#2C3761] p-4">
          <div>
            <p className="text-xs text-[#94A3B8]">Score</p>
            <p className="font-pixel text-base text-[#4CC9F0] mt-1 tabular-nums">{scorePercent}%</p>
          </div>
          <div>
            <p className="text-xs text-[#94A3B8]">Correct</p>
            <p className="font-pixel text-base text-[#38E8A5] mt-1 tabular-nums">
              {correctCount}/{activeDeck.questions.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#94A3B8]">Reward</p>
            <p className="font-pixel text-base text-[#FFD166] mt-1 tabular-nums">
              {passed ? `+${activeDeck.xpReward}` : '+25'} XP
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => startDeck(activeDeck)}
            className="arcade-btn px-5 py-3 bg-[#38E8A5] text-[#0B0D17] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('click');
              setMode('MENU');
            }}
            className="arcade-btn px-5 py-3 bg-[#1C233F] border-2 border-[#2C3761] text-[#F1F5FF] font-semibold text-sm cursor-pointer"
          >
            All Quizzes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-pixel text-lg sm:text-xl text-[#4CC9F0]">Quiz Arena</h1>
          <p className="text-sm text-[#CBD5F5] mt-2">
            Pick a deck to test your AI knowledge and earn bonus XP. Use keys 1–4 for speedy answers!
          </p>
        </div>
        <span className="text-xs font-mono text-[#38E8A5] tabular-nums whitespace-nowrap">
          {completedQuizzes.length}/{QUIZ_DECKS.length} Decks Passed
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {QUIZ_DECKS.map((deck) => {
          const passed = completedQuizzes.includes(deck.id);
          return (
            <article key={deck.id} className="arcade-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <p className="text-xs text-[#94A3B8]">
                  <span>{deck.topic}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{deck.questions.length} questions</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-mono text-[#FFD166] tabular-nums">{deck.xpReward} XP</span>
                </p>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-[#F1F5FF]">{deck.title}</h2>
                  {passed && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#38E8A5] shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Passed
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#CBD5F5] leading-relaxed">{deck.description}</p>
              </div>
              <button
                type="button"
                onClick={() => startDeck(deck)}
                className={`arcade-btn py-2.5 px-5 text-sm font-semibold self-start cursor-pointer ${
                  passed
                    ? 'bg-[#1C233F] border-2 border-[#38E8A5] text-[#38E8A5]'
                    : 'bg-[#FFD166] text-[#0B0D17]'
                }`}
              >
                {passed ? 'Replay Quiz' : 'Start Quiz'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
