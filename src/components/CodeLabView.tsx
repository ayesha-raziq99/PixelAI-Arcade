import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, Play, RotateCcw, XCircle } from 'lucide-react';
import { CODING_QUESTS } from '../data/arcadeData';
import { playSfx } from '../lib/sound';
import type { CodingQuest } from '../types/arcade';

interface CodeLabViewProps {
  initialQuestId?: string;
  completedLessons: string[];
  onCompleteQuest: (quest: CodingQuest) => void;
}

function buildDefaults(quest: CodingQuest): Record<string, number | string> {
  const next: Record<string, number | string> = {};
  for (const p of quest.params) {
    next[p.key] = p.defaultValue;
  }
  return next;
}

export function CodeLabView({
  initialQuestId,
  completedLessons,
  onCompleteQuest,
}: CodeLabViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialQuestId && CODING_QUESTS.some((q) => q.id === initialQuestId)
      ? initialQuestId
      : CODING_QUESTS[0].id
  );
  const quest = useMemo(
    () => CODING_QUESTS.find((q) => q.id === selectedId) ?? CODING_QUESTS[0],
    [selectedId]
  );

  const [values, setValues] = useState<Record<string, number | string>>(() => buildDefaults(quest));
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<ReturnType<CodingQuest['evaluate']> | null>(null);
  const [justAwarded, setJustAwarded] = useState(false);

  useEffect(() => {
    if (initialQuestId && CODING_QUESTS.some((q) => q.id === initialQuestId)) {
      const target = CODING_QUESTS.find((q) => q.id === initialQuestId)!;
      setSelectedId(target.id);
      setValues(buildDefaults(target));
      setResult(null);
      setShowHint(false);
      setJustAwarded(false);
    }
  }, [initialQuestId]);

  const handleSelectQuest = (q: CodingQuest) => {
    playSfx('click');
    setSelectedId(q.id);
    setValues(buildDefaults(q));
    setResult(null);
    setShowHint(false);
    setJustAwarded(false);
  };

  const handleChangeParam = (key: string, nextVal: number | string) => {
    setValues((prev) => ({ ...prev, [key]: nextVal }));
    setJustAwarded(false);
  };

  const handleRun = () => {
    playSfx('run');
    const evalResult = quest.evaluate(values);
    setResult(evalResult);

    if (evalResult.passed) {
      const alreadyDone = completedLessons.includes(quest.id);
      window.setTimeout(() => playSfx(alreadyDone ? 'correct' : 'coin'), 120);
      if (!alreadyDone) {
        setJustAwarded(true);
        onCompleteQuest(quest);
      }
    } else {
      window.setTimeout(() => playSfx('wrong'), 120);
    }
  };

  const handleReset = () => {
    playSfx('click');
    setValues(buildDefaults(quest));
    setResult(null);
    setJustAwarded(false);
  };

  const renderedCode = quest.codeTemplate.map((line) =>
    line.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => String(values[k] ?? ''))
  );

  const isCompleted = completedLessons.includes(quest.id);

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-pixel text-lg sm:text-xl text-[#FFD166]">Interactive Code Lab</h1>
          <p className="text-sm text-[#CBD5F5] mt-2">
            Tweak the live code parameters, run the test suite, and teach each AI robot to pass.
          </p>
        </div>
        <span className="text-xs font-mono text-[#38E8A5] tabular-nums whitespace-nowrap">
          {completedLessons.length}/{CODING_QUESTS.length} Quests Completed
        </span>
      </div>

      {/* Horizontal Quest Picker Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Coding quests">
        {CODING_QUESTS.map((q) => {
          const active = q.id === quest.id;
          const done = completedLessons.includes(q.id);
          return (
            <button
              key={q.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectQuest(q)}
              className={`px-3.5 py-2 text-xs font-semibold border-2 whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1C233F] border-[#4CC9F0] text-[#F1F5FF]'
                  : 'bg-[#14192D] border-[#2C3761] text-[#CBD5F5] hover:border-[#4CC9F0]/60'
              }`}
            >
              <span className="font-mono text-[#FFD166]">{q.order}.</span>
              <span>{q.title}</span>
              {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#38E8A5]" />}
            </button>
          );
        })}
      </div>

      {/* Two-zone Educational Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone (65%): Code Editor & Test Output Stage */}
        <div className="lg:col-span-7 space-y-5">
          <div className="arcade-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs text-[#94A3B8]">
                  <span>Stage {quest.order}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{quest.topic}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{quest.difficulty}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-mono text-[#FFD166] tabular-nums">{quest.xpReward} XP</span>
                </p>
                <h2 className="text-lg font-bold text-[#F1F5FF]">{quest.title}</h2>
              </div>
              {isCompleted && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38E8A5]">
                  <CheckCircle2 className="w-4 h-4" />
                  Cleared
                </span>
              )}
            </div>

            <p className="text-sm text-[#CBD5F5] leading-relaxed">{quest.goal}</p>

            {/* Live Code Block */}
            <div className="bg-[#0B0D17] border-2 border-[#2C3761] p-4 sm:p-5 overflow-x-auto">
              <div className="space-y-1.5 font-mono text-xs sm:text-sm leading-relaxed">
                {renderedCode.map((line, idx) => (
                  <div key={idx} className="flex gap-4">
                    <span className="text-[#58648E] select-none w-5 text-right tabular-nums">
                      {idx + 1}
                    </span>
                    <pre className="text-[#E2ECFF] whitespace-pre">{line}</pre>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleRun}
                className="arcade-btn px-6 py-2.5 bg-[#38E8A5] text-[#0B0D17] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Run Code</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setShowHint((h) => !h);
                }}
                className="arcade-btn px-4 py-2.5 bg-[#1C233F] border-2 border-[#2C3761] text-[#FFD166] font-semibold text-sm inline-flex items-center gap-2 hover:border-[#FFD166] cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="arcade-btn px-4 py-2.5 bg-[#1C233F] border-2 border-[#2C3761] text-[#CBD5F5] font-semibold text-sm inline-flex items-center gap-2 hover:border-[#4CC9F0] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>

            {showHint && (
              <div className="bg-[#1C233F] border border-[#FFD166]/60 p-4 text-sm text-[#FFF3B0] leading-relaxed">
                <span className="font-semibold text-[#FFD166]">Hint: </span>
                {quest.hint}
              </div>
            )}
          </div>

          {/* Test Runner Output */}
          <div className="arcade-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-pixel text-xs sm:text-sm text-[#F1F5FF]">Test Output</h3>
              {result && (
                <span
                  className={`text-xs font-mono font-semibold tabular-nums ${
                    result.passed ? 'text-[#38E8A5]' : 'text-[#FF5D73]'
                  }`}
                >
                  {result.accuracy}% Accuracy · {result.passed ? 'PASSED' : 'TRY AGAIN'}
                </span>
              )}
            </div>

            {!result ? (
              <p className="text-sm text-[#94A3B8]">
                Adjust the parameters on the right and click Run Code to test your AI model.
              </p>
            ) : (
              <div className="space-y-4">
                {/* Visual Accuracy Meter */}
                <div className="h-3.5 w-full bg-[#0B0D17] border border-[#2C3761] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      result.passed ? 'bg-[#38E8A5]' : 'bg-[#FF9F1C]'
                    }`}
                    style={{ width: `${result.accuracy}%` }}
                  />
                </div>

                {/* Result Message */}
                <div
                  className={`flex items-start gap-2.5 text-sm leading-relaxed ${
                    result.passed ? 'text-[#38E8A5]' : 'text-[#FFD166]'
                  }`}
                >
                  {result.passed ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#FF5D73]" />
                  )}
                  <div>
                    <p>{result.feedback}</p>
                    {justAwarded && (
                      <p className="font-mono text-xs text-[#FFD166] mt-1">
                        +{quest.xpReward} XP earned and saved to your progress tracker!
                      </p>
                    )}
                  </div>
                </div>

                {/* Line-by-line test results */}
                <div className="bg-[#0B0D17] border border-[#2C3761] p-4 space-y-1.5 font-mono text-xs overflow-x-auto">
                  {result.outputLines.map((line, i) => {
                    const pass = line.startsWith('PASS');
                    return (
                      <div
                        key={i}
                        className={`whitespace-pre ${pass ? 'text-[#38E8A5]' : 'text-[#FF5D73]'}`}
                      >
                        {line}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Zone (35%): Controls & Visual Preview */}
        <aside className="lg:col-span-5 space-y-5">
          {quest.image && (
            <div className="arcade-card overflow-hidden">
              <div className="aspect-[4/3] bg-[#0B0D17]">
                <img
                  src={quest.image}
                  alt={quest.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover pixel-art"
                />
              </div>
            </div>
          )}

          <div className="arcade-card p-6 space-y-5">
            <h3 className="font-pixel text-xs sm:text-sm text-[#4CC9F0]">Tune Parameters</h3>

            <div className="space-y-5">
              {quest.params.map((param) => {
                const value = values[param.key];
                if (param.type === 'number') {
                  return (
                    <div key={param.key} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <label htmlFor={`param-${param.key}`} className="font-medium text-[#F1F5FF]">
                          {param.label}
                        </label>
                        <span className="font-mono text-[#FFD166] tabular-nums">
                          {value}
                          {param.unit ? ` ${param.unit}` : ''}
                        </span>
                      </div>
                      <input
                        id={`param-${param.key}`}
                        type="range"
                        min={param.min}
                        max={param.max}
                        step={param.step}
                        value={Number(value)}
                        onChange={(e) => handleChangeParam(param.key, Number(e.target.value))}
                        className="w-full accent-[#4CC9F0] cursor-pointer h-2 bg-[#0B0D17]"
                      />
                      <div className="flex justify-between text-[11px] font-mono text-[#94A3B8] tabular-nums">
                        <span>
                          {param.min}
                          {param.unit ?? ''}
                        </span>
                        <span>
                          {param.max}
                          {param.unit ?? ''}
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={param.key} className="space-y-2">
                    <label
                      htmlFor={`param-${param.key}`}
                      className="block text-sm font-medium text-[#F1F5FF]"
                    >
                      {param.label}
                    </label>
                    <select
                      id={`param-${param.key}`}
                      value={String(value)}
                      onChange={(e) => {
                        playSfx('click');
                        handleChangeParam(param.key, e.target.value);
                      }}
                      className="w-full px-3 py-2.5 bg-[#0B0D17] border-2 border-[#2C3761] text-[#F1F5FF] text-sm font-mono focus:border-[#4CC9F0] focus:outline-none cursor-pointer"
                    >
                      {param.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
