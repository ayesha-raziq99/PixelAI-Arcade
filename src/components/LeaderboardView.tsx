import { useState } from 'react';
import { Check, Copy, Trash2, UserPlus } from 'lucide-react';
import { playSfx } from '../lib/sound';
import type { FriendLink, PlayerProfile } from '../types/arcade';
import { PixelAvatar, PixelCoin } from './PixelSprites';

interface LeaderboardViewProps {
  isSignedIn: boolean;
  currentUserId: string | null;
  myProfile: PlayerProfile | null;
  profiles: PlayerProfile[];
  friends: FriendLink[];
  loading: boolean;
  errorMsg: string | null;
  onSignIn: () => void;
  onAddFriendByCode: (code: string) => Promise<{ ok: boolean; message: string }>;
  onRemoveFriend: (linkId: string) => Promise<void>;
}

export function LeaderboardView({
  isSignedIn,
  currentUserId,
  myProfile,
  profiles,
  friends,
  loading,
  errorMsg,
  onSignIn,
  onAddFriendByCode,
  onRemoveFriend,
}: LeaderboardViewProps) {
  const [scope, setScope] = useState<'all' | 'friends'>('all');
  const [codeInput, setCodeInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const friendIds = new Set(friends.map((f) => f.friendId));
  const sortedProfiles = [...profiles]
    .filter((p) => (scope === 'friends' ? p.userId === currentUserId || friendIds.has(p.userId) : true))
    .sort((a, b) => b.xp - a.xp || b.lessonsCompleted - a.lessonsCompleted);

  const handleCopyCode = async () => {
    if (!myProfile?.friendCode) return;
    playSfx('coin');
    try {
      await navigator.clipboard.writeText(myProfile.friendCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length < 6) {
      playSfx('wrong');
      setStatusMsg({ ok: false, text: 'Enter a valid 6-character Friend Code.' });
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    const res = await onAddFriendByCode(cleaned);
    setSubmitting(false);
    setStatusMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      playSfx('achievement');
      setCodeInput('');
    } else {
      playSfx('wrong');
    }
  };

  if (!isSignedIn) {
    return (
      <div className="max-w-2xl mx-auto arcade-card p-8 sm:p-10 text-center space-y-5">
        <h1 className="font-pixel text-lg sm:text-xl text-[#FFD166]">Friend Leaderboard</h1>
        <p className="text-sm sm:text-base text-[#CBD5F5] leading-relaxed max-w-md mx-auto">
          Sign in with Google to save your progress to the cloud, get your personal Friend Code, and compete with classmates.
        </p>
        <button
          type="button"
          onClick={() => {
            playSfx('start');
            onSignIn();
          }}
          className="arcade-btn px-7 py-3.5 bg-[#FFD166] text-[#0B0D17] font-semibold text-sm cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-pixel text-lg sm:text-xl text-[#FFD166]">Leaderboard</h1>
          <p className="text-sm text-[#CBD5F5] mt-2">
            Race friends and classmates by completing Code Lab quests and passing Quiz Arena decks.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#14192D] border-2 border-[#2C3761] self-start">
          <button
            type="button"
            onClick={() => {
              playSfx('click');
              setScope('all');
            }}
            className={`px-4 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              scope === 'all' ? 'bg-[#FFD166] text-[#0B0D17]' : 'text-[#CBD5F5] hover:text-white'
            }`}
          >
            All Players
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('click');
              setScope('friends');
            }}
            className={`px-4 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              scope === 'friends' ? 'bg-[#FFD166] text-[#0B0D17]' : 'text-[#CBD5F5] hover:text-white'
            }`}
          >
            Friends ({friends.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Standings Table */}
        <div className="lg:col-span-8 arcade-card overflow-hidden">
          <div className="px-5 py-4 border-b-2 border-[#2C3761] flex items-center justify-between gap-4">
            <h2 className="font-pixel text-xs sm:text-sm text-[#F1F5FF]">
              {scope === 'friends' ? 'Your Squad' : 'Top Arcade Coders'}
            </h2>
            <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
              {sortedProfiles.length} {sortedProfiles.length === 1 ? 'player' : 'players'}
            </span>
          </div>

          {errorMsg && (
            <div className="p-5 text-sm text-[#FF5D73] border-b border-[#2C3761]">{errorMsg}</div>
          )}

          {loading ? (
            <div className="p-8 text-center text-sm text-[#94A3B8]">Loading leaderboard...</div>
          ) : sortedProfiles.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#94A3B8]">
              No players visible yet. Make sure your profile visibility is set to Arcade in Profile settings.
            </div>
          ) : (
            <div className="divide-y divide-[#252E52]">
              {sortedProfiles.map((player, index) => {
                const isMe = player.userId === currentUserId;
                const rank = index + 1;
                const link = friends.find((f) => f.friendId === player.userId);
                return (
                  <div
                    key={player.userId}
                    className={`px-5 py-4 flex items-center justify-between gap-4 ${
                      isMe ? 'bg-[#1C233F]/80' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-pixel text-xs w-7 shrink-0 tabular-nums ${
                          rank === 1
                            ? 'text-[#FFD166]'
                            : rank === 2
                            ? 'text-[#CBD5F5]'
                            : rank === 3
                            ? 'text-[#FF9F1C]'
                            : 'text-[#64748B]'
                        }`}
                      >
                        #{rank}
                      </span>
                      <PixelAvatar avatarKey={player.avatarKey} size={40} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#F1F5FF] truncate">
                          {player.displayName} {isMe ? '(You)' : ''}
                        </p>
                        <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
                          Level {player.level} · {player.lessonsCompleted} quests · {player.badgesCount} badges
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 font-mono text-sm font-semibold text-[#FFD166] tabular-nums">
                        <PixelCoin className="w-4 h-4" />
                        <span>{player.xp}</span>
                      </div>
                      {link && !isMe && (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('click');
                            void onRemoveFriend(link.id);
                          }}
                          className="p-1.5 text-[#94A3B8] hover:text-[#FF5D73] transition-colors cursor-pointer"
                          aria-label={`Remove ${player.displayName} from friends`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {scope === 'friends' && friends.length === 0 && (
            <div className="px-5 py-6 border-t border-[#252E52] text-xs text-[#94A3B8]">
              Share your Friend Code on the right with classmates to build your squad leaderboard.
            </div>
          )}
        </div>

        {/* Friend Code Panel */}
        <aside className="lg:col-span-4 space-y-5">
          {myProfile && (
            <div className="arcade-card p-5 space-y-3">
              <h3 className="font-pixel text-xs text-[#4CC9F0]">Your Friend Code</h3>
              <p className="text-xs text-[#CBD5F5] leading-relaxed">
                Send this code to classmates so they can add you on their leaderboard.
              </p>
              <div className="flex items-center justify-between gap-2 bg-[#0B0D17] border-2 border-[#2C3761] px-3.5 py-2.5">
                <span className="font-mono text-base font-bold tracking-widest text-[#FFD166]">
                  {myProfile.friendCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38E8A5] hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleAddFriend} className="arcade-card p-5 space-y-3">
            <h3 className="font-pixel text-xs text-[#38E8A5]">Add a Friend</h3>
            <label htmlFor="friend-code-input" className="block text-xs text-[#CBD5F5]">
              Enter a classmate&apos;s 6-character code
            </label>
            <input
              id="friend-code-input"
              type="text"
              maxLength={10}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. A7K2MP"
              className="w-full px-3 py-2.5 bg-[#0B0D17] border-2 border-[#2C3761] text-[#F1F5FF] font-mono text-sm uppercase tracking-wider focus:border-[#38E8A5] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="arcade-btn w-full py-2.5 bg-[#38E8A5] text-[#0B0D17] font-semibold text-xs inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Searching...' : 'Add Friend'}</span>
            </button>
            {statusMsg && (
              <p className={`text-xs ${statusMsg.ok ? 'text-[#38E8A5]' : 'text-[#FF5D73]'}`}>
                {statusMsg.text}
              </p>
            )}
          </form>
        </aside>
      </div>
    </div>
  );
}
