import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ArcadeShell } from './components/ArcadeShell';
import { BadgesView } from './components/BadgesView';
import { CodeLabView } from './components/CodeLabView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileModal } from './components/ProfileModal';
import { QuizArenaView } from './components/QuizArenaView';
import { ACHIEVEMENT_BADGES } from './data/arcadeData';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './lib/firebase';
import { isSoundEnabled, playSfx, setSoundEnabled } from './lib/sound';
import {
  type AvatarKey,
  type CodingQuest,
  type FriendLink,
  type GradeLevel,
  type LocalProgressState,
  type NavTab,
  type PlayerProfile,
  type QuizDeck,
  VALIDATION_RULES,
  type VisibilityMode,
  computeLevelFromXp,
  generateFriendCode,
  getTodayIso,
  sanitizeDisplayName,
} from './types/arcade';

const GUEST_STORAGE_KEY = 'pixelai_arcade_guest_v1';

const DEFAULT_LOCAL: LocalProgressState = {
  xp: 0,
  streak: 1,
  completedLessons: [],
  completedQuizzes: [],
  unlockedBadges: [],
  bestQuizScore: 0,
  lastActiveDate: getTodayIso(),
  displayName: 'Pixel Coder',
  avatarKey: 'bot_cyan',
  visibility: 'arcade',
  gradeLevel: 'middle',
};

function readLocalState(): LocalProgressState {
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return DEFAULT_LOCAL;
    const parsed = JSON.parse(raw) as Partial<LocalProgressState>;
    return {
      xp: typeof parsed.xp === 'number' ? Math.max(0, Math.min(VALIDATION_RULES.maxXp, parsed.xp)) : 0,
      streak: typeof parsed.streak === 'number' ? Math.max(0, Math.min(365, parsed.streak)) : 1,
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons.slice(0, VALIDATION_RULES.maxListSize)
        : [],
      completedQuizzes: Array.isArray(parsed.completedQuizzes)
        ? parsed.completedQuizzes.slice(0, VALIDATION_RULES.maxListSize)
        : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? parsed.unlockedBadges.slice(0, VALIDATION_RULES.maxListSize)
        : [],
      bestQuizScore:
        typeof parsed.bestQuizScore === 'number'
          ? Math.max(0, Math.min(100, parsed.bestQuizScore))
          : 0,
      lastActiveDate:
        typeof parsed.lastActiveDate === 'string' && parsed.lastActiveDate.length === 10
          ? parsed.lastActiveDate
          : getTodayIso(),
      displayName: sanitizeDisplayName(parsed.displayName ?? 'Pixel Coder'),
      avatarKey: parsed.avatarKey ?? 'bot_cyan',
      visibility: parsed.visibility === 'private' ? 'private' : 'arcade',
      gradeLevel: parsed.gradeLevel ?? 'middle',
    };
  } catch {
    return DEFAULT_LOCAL;
  }
}

function saveLocalState(next: LocalProgressState): void {
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

function computeStreak(prevDate: string, prevStreak: number): number {
  const today = getTodayIso();
  if (prevDate === today) return Math.max(1, prevStreak);
  const diffDays = Math.round(
    (new Date(`${today}T00:00:00Z`).getTime() - new Date(`${prevDate}T00:00:00Z`).getTime()) /
      86400000
  );
  if (diffDays === 1) return Math.min(365, prevStreak + 1);
  return 1;
}

function ArcadeApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeQuestId, setActiveQuestId] = useState<string | undefined>(undefined);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [toast, setToast] = useState<{ title: string; subtitle: string; accent: 'gold' | 'mint' | 'coral' } | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [progress, setProgress] = useState<LocalProgressState>(() => readLocalState());
  const [myProfile, setMyProfile] = useState<PlayerProfile | null>(null);
  const [profiles, setProfiles] = useState<PlayerProfile[]>([]);
  const [friends, setFriends] = useState<FriendLink[]>([]);
  const [lbLoading, setLbLoading] = useState(false);
  const [lbError, setLbError] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback(
    (title: string, subtitle: string, accent: 'gold' | 'mint' | 'coral' = 'gold') => {
      setToast({ title, subtitle, accent });
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 3600);
    },
    []
  );

  useEffect(() => {
    saveLocalState(progress);
  }, [progress]);

  useEffect(() => {
    const titles: Record<NavTab, string> = {
      home: 'PixelAI Arcade – Learn AI Coding Games & Quizzes for Kids',
      lab: 'Interactive AI Code Lab – PixelAI Arcade',
      quiz: 'AI Quiz Arena – PixelAI Arcade',
      badges: 'Pixel Achievement Badges – PixelAI Arcade',
      leaderboard: 'Friend Leaderboard – PixelAI Arcade',
    };
    document.title = titles[activeTab];
  }, [activeTab]);

  // Listen for Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load or initialize user documents when signed in
  useEffect(() => {
    if (!authReady || !user) {
      setMyProfile(null);
      setProfiles([]);
      setFriends([]);
      return;
    }

    let cancelled = false;
    const uid = user.uid;

    const bootstrapUser = async () => {
      let currentOp: OperationType = OperationType.GET;
      let currentPath = `playerProfiles/${uid}`;
      try {
        const profileRef = doc(db, 'playerProfiles', uid);
        const privateRef = doc(db, 'userPrivate', uid);
        const progressRef = doc(db, 'userProgress', uid);

        currentOp = OperationType.GET;
        currentPath = `playerProfiles/${uid}`;
        const profileSnap = await getDoc(profileRef);
        currentPath = `userPrivate/${uid}`;
        const privateSnap = await getDoc(privateRef);
        currentPath = `userProgress/${uid}`;
        const progressSnap = await getDoc(progressRef);

        const local = readLocalState();
        const today = getTodayIso();

        if (!profileSnap.exists()) {
          currentOp = OperationType.CREATE;
          currentPath = `playerProfiles/${uid}`;
          const initialName = sanitizeDisplayName(user.displayName || local.displayName);
          const initialFriendCode = generateFriendCode(uid);
          const newProfile: PlayerProfile = {
            userId: uid,
            displayName: initialName,
            avatarKey: local.avatarKey,
            friendCode: initialFriendCode,
            visibility: 'arcade',
            xp: Math.min(VALIDATION_RULES.maxXp, Math.round(local.xp)),
            level: computeLevelFromXp(local.xp),
            streak: Math.max(1, Math.min(365, Math.round(local.streak))),
            lessonsCompleted: local.completedLessons.length,
            quizzesPassed: local.completedQuizzes.length,
            bestQuizScore: Math.min(100, Math.round(local.bestQuizScore)),
            badgesCount: local.unlockedBadges.length,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, newProfile);
          if (!cancelled) {
            setMyProfile({ ...newProfile, createdAt: undefined, updatedAt: undefined });
          }
        } else if (!cancelled) {
          setMyProfile(profileSnap.data() as PlayerProfile);
        }

        if (!privateSnap.exists()) {
          currentOp = OperationType.CREATE;
          currentPath = `userPrivate/${uid}`;
          await setDoc(privateRef, {
            userId: uid,
            email: (user.email || 'student@pixelai.local').slice(0, 160),
            soundEnabled: isSoundEnabled(),
            gradeLevel: local.gradeLevel,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (!cancelled) {
          const privData = privateSnap.data();
          if (typeof privData.soundEnabled === 'boolean') {
            setSoundEnabled(privData.soundEnabled);
            setSoundOn(privData.soundEnabled);
          }
          if (typeof privData.gradeLevel === 'string') {
            setProgress((prev) => ({
              ...prev,
              gradeLevel: privData.gradeLevel as GradeLevel,
            }));
          }
        }

        if (!progressSnap.exists()) {
          currentOp = OperationType.CREATE;
          currentPath = `userProgress/${uid}`;
          await setDoc(progressRef, {
            userId: uid,
            completedLessons: local.completedLessons.slice(0, VALIDATION_RULES.maxListSize),
            completedQuizzes: local.completedQuizzes.slice(0, VALIDATION_RULES.maxListSize),
            unlockedBadges: local.unlockedBadges.slice(0, VALIDATION_RULES.maxListSize),
            lastActiveDate: today,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (!cancelled) {
          const pData = profileSnap.exists() ? (profileSnap.data() as PlayerProfile) : null;
          const prData = progressSnap.data();
          const mergedLessons = Array.from(
            new Set([
              ...(Array.isArray(prData.completedLessons) ? prData.completedLessons : []),
              ...local.completedLessons,
            ])
          ).slice(0, VALIDATION_RULES.maxListSize);
          const mergedQuizzes = Array.from(
            new Set([
              ...(Array.isArray(prData.completedQuizzes) ? prData.completedQuizzes : []),
              ...local.completedQuizzes,
            ])
          ).slice(0, VALIDATION_RULES.maxListSize);
          const mergedBadges = Array.from(
            new Set([
              ...(Array.isArray(prData.unlockedBadges) ? prData.unlockedBadges : []),
              ...local.unlockedBadges,
            ])
          ).slice(0, VALIDATION_RULES.maxListSize);

          const nextXp = Math.max(pData?.xp ?? 0, local.xp);
          const nextBest = Math.max(pData?.bestQuizScore ?? 0, local.bestQuizScore);
          const nextStreak = computeStreak(
            typeof prData.lastActiveDate === 'string' ? prData.lastActiveDate : today,
            pData?.streak ?? local.streak
          );

          setProgress({
            xp: nextXp,
            streak: nextStreak,
            completedLessons: mergedLessons,
            completedQuizzes: mergedQuizzes,
            unlockedBadges: mergedBadges,
            bestQuizScore: nextBest,
            lastActiveDate: today,
            displayName: pData?.displayName ?? local.displayName,
            avatarKey: pData?.avatarKey ?? local.avatarKey,
            visibility: pData?.visibility ?? local.visibility,
            gradeLevel: local.gradeLevel,
          });
        }
      } catch (error) {
        handleFirestoreError(error, currentOp, currentPath);
      }
    };

    bootstrapUser().catch((err) => {
      console.error('Failed to bootstrap player profile:', err);
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Live leaderboard & friend links listeners when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    setLbLoading(true);
    setLbError(null);

    const profilesQ = query(
      collection(db, 'playerProfiles'),
      where('visibility', '==', 'arcade'),
      limit(50)
    );
    const unsubProfiles = onSnapshot(
      profilesQ,
      (snap) => {
        const list: PlayerProfile[] = [];
        snap.forEach((d) => {
          list.push(d.data() as PlayerProfile);
        });
        setProfiles(list);
        setLbLoading(false);
      },
      (error) => {
        setLbLoading(false);
        setLbError('Unable to load leaderboard right now.');
        handleFirestoreError(error, OperationType.LIST, 'playerProfiles');
      }
    );

    const friendsQ = query(
      collection(db, 'friendLinks'),
      where('ownerId', '==', user.uid),
      limit(50)
    );
    const unsubFriends = onSnapshot(
      friendsQ,
      (snap) => {
        const list: FriendLink[] = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({
            id: d.id,
            ownerId: String(data.ownerId),
            friendId: String(data.friendId),
            friendName: String(data.friendName),
          });
        });
        setFriends(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'friendLinks');
      }
    );

    return () => {
      unsubProfiles();
      unsubFriends();
    };
  }, [authReady, user]);

  const syncProgressToCloud = useCallback(
    async (next: LocalProgressState) => {
      if (!user) return;
      const uid = user.uid;
      try {
        await updateDoc(doc(db, 'playerProfiles', uid), {
          xp: Math.min(VALIDATION_RULES.maxXp, Math.round(next.xp)),
          level: computeLevelFromXp(next.xp),
          streak: Math.max(0, Math.min(365, Math.round(next.streak))),
          lessonsCompleted: Math.min(50, next.completedLessons.length),
          quizzesPassed: Math.min(50, next.completedQuizzes.length),
          bestQuizScore: Math.min(100, Math.round(next.bestQuizScore)),
          badgesCount: Math.min(VALIDATION_RULES.maxListSize, next.unlockedBadges.length),
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'userProgress', uid), {
          completedLessons: next.completedLessons.slice(0, VALIDATION_RULES.maxListSize),
          completedQuizzes: next.completedQuizzes.slice(0, VALIDATION_RULES.maxListSize),
          unlockedBadges: next.unlockedBadges.slice(0, VALIDATION_RULES.maxListSize),
          lastActiveDate: getTodayIso(),
          updatedAt: serverTimestamp(),
        });
        setMyProfile((prev) =>
          prev
            ? {
                ...prev,
                xp: next.xp,
                level: computeLevelFromXp(next.xp),
                streak: next.streak,
                lessonsCompleted: next.completedLessons.length,
                quizzesPassed: next.completedQuizzes.length,
                bestQuizScore: next.bestQuizScore,
                badgesCount: next.unlockedBadges.length,
              }
            : prev
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `userProgress/${uid}`);
      }
    },
    [user]
  );

  // Evaluate achievement badges after state changes
  const evaluateBadges = useCallback(
    (base: LocalProgressState, friendsCount: number): LocalProgressState => {
      let bonusXp = 0;
      const newlyUnlocked: string[] = [];
      const currentSet = new Set(base.unlockedBadges);

      const level = computeLevelFromXp(base.xp);
      for (const badge of ACHIEVEMENT_BADGES) {
        if (currentSet.has(badge.id)) continue;
        if (
          badge.checkUnlocked({
            xp: base.xp,
            level,
            streak: base.streak,
            completedLessons: base.completedLessons,
            completedQuizzes: base.completedQuizzes,
            bestQuizScore: base.bestQuizScore,
            friendsCount,
          })
        ) {
          currentSet.add(badge.id);
          newlyUnlocked.push(badge.title);
          bonusXp += badge.xpBonus;
        }
      }

      if (newlyUnlocked.length > 0) {
        window.setTimeout(() => playSfx('achievement'), 260);
        showToast(
          `Badge Unlocked: ${newlyUnlocked[0]}`,
          `+${bonusXp} bonus XP earned!`,
          'gold'
        );
      }

      const finalXp = Math.min(VALIDATION_RULES.maxXp, base.xp + bonusXp);
      const prevLevel = computeLevelFromXp(base.xp);
      const nextLevel = computeLevelFromXp(finalXp);
      if (nextLevel > prevLevel) {
        window.setTimeout(() => playSfx('levelUp'), 420);
      }

      return {
        ...base,
        xp: finalXp,
        unlockedBadges: Array.from(currentSet).slice(0, VALIDATION_RULES.maxListSize),
      };
    },
    [showToast]
  );

  // Re-check friend badge when friend count changes
  useEffect(() => {
    if (!authReady || !user || friends.length === 0) return;
    if (progress.unlockedBadges.includes('badge-social-spark')) return;
    const next = evaluateBadges(progress, friends.length);
    if (next.unlockedBadges.length > progress.unlockedBadges.length) {
      setProgress(next);
      void syncProgressToCloud(next);
    }
  }, [authReady, user, friends.length, progress, evaluateBadges, syncProgressToCloud]);

  const handleCompleteQuest = (quest: CodingQuest) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(quest.id)) return prev;
      const updated: LocalProgressState = {
        ...prev,
        xp: Math.min(VALIDATION_RULES.maxXp, prev.xp + quest.xpReward),
        streak: computeStreak(prev.lastActiveDate, prev.streak),
        lastActiveDate: getTodayIso(),
        completedLessons: [...prev.completedLessons, quest.id].slice(0, VALIDATION_RULES.maxListSize),
      };
      const withBadges = evaluateBadges(updated, friends.length);
      void syncProgressToCloud(withBadges);
      return withBadges;
    });
  };

  const handleFinishQuiz = (deck: QuizDeck, scorePercent: number, passed: boolean) => {
    setProgress((prev) => {
      const alreadyPassed = prev.completedQuizzes.includes(deck.id);
      const earnedXp = passed ? (alreadyPassed ? 40 : deck.xpReward) : 25;
      const updated: LocalProgressState = {
        ...prev,
        xp: Math.min(VALIDATION_RULES.maxXp, prev.xp + earnedXp),
        streak: computeStreak(prev.lastActiveDate, prev.streak),
        lastActiveDate: getTodayIso(),
        bestQuizScore: Math.max(prev.bestQuizScore, scorePercent),
        completedQuizzes:
          passed && !alreadyPassed
            ? [...prev.completedQuizzes, deck.id].slice(0, VALIDATION_RULES.maxListSize)
            : prev.completedQuizzes,
      };
      const withBadges = evaluateBadges(updated, friends.length);
      void syncProgressToCloud(withBadges);
      return withBadges;
    });
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (user) {
      void updateDoc(doc(db, 'userPrivate', user.uid), {
        soundEnabled: next,
        updatedAt: serverTimestamp(),
      }).catch((error) => handleFirestoreError(error, OperationType.UPDATE, `userPrivate/${user.uid}`));
    }
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      playSfx('start');
      showToast('Welcome Back!', 'Your cloud progress and leaderboard are live.', 'mint');
    } catch {
      showToast('Sign In Canceled', 'You can keep playing locally anytime.', 'coral');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setProfileModalOpen(false);
    showToast('Signed Out', 'See you on your next AI quest!', 'mint');
  };

  const handleSaveProfile = async (next: {
    displayName: string;
    avatarKey: AvatarKey;
    visibility: VisibilityMode;
    gradeLevel: GradeLevel;
  }) => {
    setProgress((prev) => ({
      ...prev,
      displayName: next.displayName,
      avatarKey: next.avatarKey,
      visibility: next.visibility,
      gradeLevel: next.gradeLevel,
    }));

    if (!user) return;
    const uid = user.uid;
    try {
      await updateDoc(doc(db, 'playerProfiles', uid), {
        displayName: next.displayName,
        avatarKey: next.avatarKey,
        visibility: next.visibility,
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'userPrivate', uid), {
        gradeLevel: next.gradeLevel,
        updatedAt: serverTimestamp(),
      });
      setMyProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: next.displayName,
              avatarKey: next.avatarKey,
              visibility: next.visibility,
            }
          : prev
      );
      showToast('Profile Saved', 'Your arcade card has been updated.', 'mint');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `playerProfiles/${uid}`);
    }
  };

  const handleAddFriendByCode = async (
    code: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!user) return { ok: false, message: 'Sign in first to add friends.' };
    if (myProfile?.friendCode === code) {
      return { ok: false, message: 'That is your own Friend Code! Share it with a classmate.' };
    }
    try {
      const q = query(
        collection(db, 'playerProfiles'),
        where('friendCode', '==', code),
        where('visibility', '==', 'arcade'),
        limit(5)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        return { ok: false, message: 'No visible player found with that Friend Code.' };
      }
      const target = snap.docs[0].data() as PlayerProfile;
      if (target.userId === user.uid) {
        return { ok: false, message: 'You cannot add yourself.' };
      }
      if (friends.some((f) => f.friendId === target.userId)) {
        return { ok: false, message: `${target.displayName} is already on your squad!` };
      }
      const linkId = `${user.uid}_${target.userId}`;
      await setDoc(doc(db, 'friendLinks', linkId), {
        ownerId: user.uid,
        friendId: target.userId,
        friendName: sanitizeDisplayName(target.displayName),
        createdAt: serverTimestamp(),
      });
      return { ok: true, message: `Added ${target.displayName} to your friend leaderboard!` };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'friendLinks');
      return { ok: false, message: 'Could not add friend right now.' };
    }
  };

  const handleRemoveFriend = async (linkId: string): Promise<void> => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'friendLinks', linkId));
      showToast('Friend Removed', 'Updated your squad leaderboard.', 'mint');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `friendLinks/${linkId}`);
    }
  };

  const level = computeLevelFromXp(progress.xp);

  return (
    <ArcadeShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      soundOn={soundOn}
      onToggleSound={handleToggleSound}
      isSignedIn={Boolean(user)}
      playerName={myProfile?.displayName ?? progress.displayName}
      xp={progress.xp}
      level={level}
      streak={progress.streak}
      onAuthAction={() => void handleSignIn()}
      onOpenProfile={() => setProfileModalOpen(true)}
      authLoading={authLoading}
    >
      {activeTab === 'home' && (
        <HomeView
          xp={progress.xp}
          level={level}
          streak={progress.streak}
          completedLessons={progress.completedLessons}
          completedQuizzes={progress.completedQuizzes}
          unlockedBadges={progress.unlockedBadges}
          bestQuizScore={progress.bestQuizScore}
          onStartQuest={(id) => {
            setActiveQuestId(id);
            setActiveTab('lab');
          }}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'lab' && (
        <CodeLabView
          initialQuestId={activeQuestId}
          completedLessons={progress.completedLessons}
          onCompleteQuest={handleCompleteQuest}
        />
      )}

      {activeTab === 'quiz' && (
        <QuizArenaView
          completedQuizzes={progress.completedQuizzes}
          onFinishQuiz={handleFinishQuiz}
        />
      )}

      {activeTab === 'badges' && <BadgesView unlockedBadges={progress.unlockedBadges} />}

      {activeTab === 'leaderboard' && (
        <LeaderboardView
          isSignedIn={Boolean(user)}
          currentUserId={user?.uid ?? null}
          myProfile={myProfile}
          profiles={profiles}
          friends={friends}
          loading={lbLoading}
          errorMsg={lbError}
          onSignIn={() => void handleSignIn()}
          onAddFriendByCode={handleAddFriendByCode}
          onRemoveFriend={handleRemoveFriend}
        />
      )}

      <ProfileModal
        key={`${profileModalOpen}-${myProfile?.displayName ?? progress.displayName}`}
        open={profileModalOpen}
        displayName={myProfile?.displayName ?? progress.displayName}
        avatarKey={myProfile?.avatarKey ?? progress.avatarKey}
        visibility={myProfile?.visibility ?? progress.visibility}
        gradeLevel={progress.gradeLevel}
        friendCode={myProfile?.friendCode ?? null}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveProfile}
        onSignOut={handleSignOut}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 arcade-card px-5 py-3.5 max-w-xs border-2 ${
            toast.accent === 'gold'
              ? 'border-[#FFD166]'
              : toast.accent === 'mint'
              ? 'border-[#38E8A5]'
              : 'border-[#FF5D73]'
          }`}
        >
          <p className="font-pixel text-[11px] text-[#FFD166]">{toast.title}</p>
          <p className="text-xs text-[#CBD5F5] mt-1">{toast.subtitle}</p>
        </div>
      )}
    </ArcadeShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ArcadeApp />
    </ErrorBoundary>
  );
}
