import { useState } from 'react';
import { LogOut, X } from 'lucide-react';
import { AVATAR_OPTIONS } from '../data/arcadeData';
import { playSfx } from '../lib/sound';
import {
  type AvatarKey,
  type GradeLevel,
  VALIDATION_RULES,
  type VisibilityMode,
} from '../types/arcade';
import { PixelAvatar } from './PixelSprites';

interface ProfileModalProps {
  open: boolean;
  displayName: string;
  avatarKey: AvatarKey;
  visibility: VisibilityMode;
  gradeLevel: GradeLevel;
  friendCode: string | null;
  onClose: () => void;
  onSave: (next: {
    displayName: string;
    avatarKey: AvatarKey;
    visibility: VisibilityMode;
    gradeLevel: GradeLevel;
  }) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function ProfileModal({
  open,
  displayName,
  avatarKey,
  visibility,
  gradeLevel,
  friendCode,
  onClose,
  onSave,
  onSignOut,
}: ProfileModalProps) {
  const [name, setName] = useState(displayName);
  const [avatar, setAvatar] = useState<AvatarKey>(avatarKey);
  const [vis, setVis] = useState<VisibilityMode>(visibility);
  const [grade, setGrade] = useState<GradeLevel>(gradeLevel);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (
      trimmed.length < VALIDATION_RULES.displayNameMin ||
      trimmed.length > VALIDATION_RULES.displayNameMax ||
      !VALIDATION_RULES.displayNameRegex.test(trimmed)
    ) {
      playSfx('wrong');
      setError('Use 2–24 letters, numbers, spaces, hyphens, or underscores.');
      return;
    }
    setError(null);
    setSaving(true);
    await onSave({ displayName: trimmed, avatarKey: avatar, visibility: vis, gradeLevel: grade });
    setSaving(false);
    playSfx('coin');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#05070E]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="arcade-card w-full max-w-md p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="profile-modal-title" className="font-pixel text-sm text-[#FFD166]">
            Player Profile
          </h2>
          <button
            type="button"
            onClick={() => {
              playSfx('click');
              onClose();
            }}
            className="p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
            aria-label="Close profile modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="player-name" className="block text-xs font-semibold text-[#CBD5F5]">
              Arcade Nickname
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={VALIDATION_RULES.displayNameMax}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#0B0D17] border-2 border-[#2C3761] text-[#F1F5FF] text-sm focus:border-[#4CC9F0] focus:outline-none"
            />
            {error && <p className="text-xs text-[#FF5D73]">{error}</p>}
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#CBD5F5]">Choose Pixel Bot</span>
            <div className="flex flex-wrap gap-2.5">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setAvatar(opt.key);
                  }}
                  className={`p-1 border-2 cursor-pointer ${
                    avatar === opt.key ? 'border-[#FFD166]' : 'border-transparent'
                  }`}
                  title={opt.label}
                >
                  <PixelAvatar avatarKey={opt.key} size={44} />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="grade-select" className="block text-xs font-semibold text-[#CBD5F5]">
                School Track
              </label>
              <select
                id="grade-select"
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full px-2.5 py-2 bg-[#0B0D17] border-2 border-[#2C3761] text-[#F1F5FF] text-xs cursor-pointer"
              >
                <option value="middle">Middle School</option>
                <option value="high">High School</option>
                <option value="club">Coding Club</option>
                <option value="explorer">Explorer</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="vis-select" className="block text-xs font-semibold text-[#CBD5F5]">
                Leaderboard
              </label>
              <select
                id="vis-select"
                value={vis}
                onChange={(e) => setVis(e.target.value as VisibilityMode)}
                className="w-full px-2.5 py-2 bg-[#0B0D17] border-2 border-[#2C3761] text-[#F1F5FF] text-xs cursor-pointer"
              >
                <option value="arcade">Visible</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>

          {friendCode && (
            <p className="text-xs text-[#94A3B8] font-mono">
              Friend Code: <span className="text-[#FFD166] font-semibold">{friendCode}</span>
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                void onSignOut();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5D73] hover:text-white cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="arcade-btn px-5 py-2.5 bg-[#38E8A5] text-[#0B0D17] font-semibold text-xs disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
