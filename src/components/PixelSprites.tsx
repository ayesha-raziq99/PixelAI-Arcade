import { AVATAR_OPTIONS } from '../data/arcadeData';
import type { AchievementBadge, AvatarKey } from '../types/arcade';

export function PixelLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={`${className} pixel-art shrink-0`}
      aria-hidden="true"
    >
      <rect x="2" y="3" width="12" height="10" fill="#1C233F" />
      <rect x="3" y="2" width="10" height="1" fill="#4CC9F0" />
      <rect x="3" y="13" width="10" height="1" fill="#4CC9F0" />
      <rect x="1" y="4" width="1" height="8" fill="#4CC9F0" />
      <rect x="14" y="4" width="1" height="8" fill="#4CC9F0" />
      <rect x="7" y="0" width="2" height="2" fill="#FFD166" />
      <rect x="4" y="6" width="3" height="3" fill="#38E8A5" />
      <rect x="9" y="6" width="3" height="3" fill="#38E8A5" />
      <rect x="5" y="7" width="1" height="1" fill="#0B0D17" />
      <rect x="10" y="7" width="1" height="1" fill="#0B0D17" />
      <rect x="5" y="10" width="6" height="1" fill="#FFD166" />
    </svg>
  );
}

export function PixelAvatar({
  avatarKey,
  size = 44,
}: {
  avatarKey: AvatarKey;
  size?: number;
}) {
  const opt = AVATAR_OPTIONS.find((a) => a.key === avatarKey) ?? AVATAR_OPTIONS[0];
  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: opt.bg,
        borderColor: opt.border,
      }}
      className="border-2 flex items-center justify-center shrink-0 arcade-shadow-sm"
    >
      <svg viewBox="0 0 16 16" className="w-[78%] h-[78%] pixel-art" aria-hidden="true">
        <rect x="7" y="1" width="2" height="2" fill="#FFD166" />
        <rect x="3" y="4" width="10" height="8" fill={opt.body} />
        <rect x="1" y="6" width="2" height="4" fill="#CBD5F5" />
        <rect x="13" y="6" width="2" height="4" fill="#CBD5F5" />
        <rect x="4" y="6" width="8" height="3" fill="#0B0D17" />
        <rect x="5" y="7" width="2" height="1" fill={opt.visor === '#0B0D17' ? '#FFFFFF' : opt.visor} />
        <rect x="9" y="7" width="2" height="1" fill={opt.visor === '#0B0D17' ? '#FFFFFF' : opt.visor} />
        <rect x="6" y="10" width="4" height="1" fill="#0B0D17" />
        <rect x="5" y="12" width="6" height="3" fill="#334168" />
        <rect x="7" y="13" width="2" height="1" fill="#38E8A5" />
      </svg>
    </div>
  );
}

export function PixelCoin({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={`${className} pixel-art shrink-0`} aria-hidden="true">
      <rect x="4" y="1" width="4" height="10" fill="#FFD166" />
      <rect x="2" y="2" width="8" height="8" fill="#FFD166" />
      <rect x="1" y="4" width="10" height="4" fill="#FFD166" />
      <rect x="3" y="3" width="6" height="6" fill="#FF9F1C" />
      <rect x="5" y="4" width="2" height="4" fill="#FFF3B0" />
    </svg>
  );
}

export function PixelBadgeArt({
  symbol,
  unlocked,
  accent,
}: {
  symbol: AchievementBadge['symbol'];
  unlocked: boolean;
  accent: AchievementBadge['accent'];
}) {
  const colorMap: Record<AchievementBadge['accent'], string> = {
    gold: '#FFD166',
    mint: '#38E8A5',
    sky: '#4CC9F0',
    coral: '#FF5D73',
    amber: '#FF9F1C',
    violet: '#A78BFA',
  };
  const fill = unlocked ? colorMap[accent] : '#3B466E';
  const hi = unlocked ? '#FFFFFF' : '#58648E';

  return (
    <div
      className={`w-14 h-14 border-2 flex items-center justify-center shrink-0 ${
        unlocked
          ? 'bg-[#1C233F] border-[#FFD166]/60'
          : 'bg-[#0F1424] border-[#2C3761]'
      }`}
    >
      <svg viewBox="0 0 16 16" className="w-9 h-9 pixel-art" aria-hidden="true">
        {symbol === 'star' && (
          <>
            <rect x="7" y="1" width="2" height="14" fill={fill} />
            <rect x="1" y="6" width="14" height="3" fill={fill} />
            <rect x="4" y="4" width="8" height="7" fill={fill} />
            <rect x="6" y="6" width="2" height="2" fill={hi} />
          </>
        )}
        {symbol === 'code' && (
          <>
            <rect x="3" y="5" width="2" height="2" fill={fill} />
            <rect x="1" y="7" width="2" height="2" fill={fill} />
            <rect x="3" y="9" width="2" height="2" fill={fill} />
            <rect x="11" y="5" width="2" height="2" fill={fill} />
            <rect x="13" y="7" width="2" height="2" fill={fill} />
            <rect x="11" y="9" width="2" height="2" fill={fill} />
            <rect x="7" y="3" width="2" height="10" fill={hi} />
          </>
        )}
        {symbol === 'cpu' && (
          <>
            <rect x="4" y="4" width="8" height="8" fill={fill} />
            <rect x="6" y="6" width="4" height="4" fill="#0B0D17" />
            <rect x="7" y="7" width="2" height="2" fill={hi} />
            <rect x="5" y="1" width="2" height="3" fill={fill} />
            <rect x="9" y="1" width="2" height="3" fill={fill} />
            <rect x="5" y="12" width="2" height="3" fill={fill} />
            <rect x="9" y="12" width="2" height="3" fill={fill} />
          </>
        )}
        {symbol === 'crown' && (
          <>
            <rect x="2" y="10" width="12" height="3" fill={fill} />
            <rect x="2" y="5" width="2" height="5" fill={fill} />
            <rect x="7" y="3" width="2" height="7" fill={fill} />
            <rect x="12" y="5" width="2" height="5" fill={fill} />
            <rect x="4" y="7" width="8" height="3" fill={fill} />
            <rect x="7" y="8" width="2" height="2" fill={hi} />
          </>
        )}
        {symbol === 'bolt' && (
          <>
            <rect x="8" y="1" width="4" height="4" fill={fill} />
            <rect x="5" y="5" width="7" height="3" fill={fill} />
            <rect x="3" y="8" width="7" height="3" fill={fill} />
            <rect x="4" y="11" width="4" height="4" fill={fill} />
            <rect x="7" y="6" width="2" height="2" fill={hi} />
          </>
        )}
        {symbol === 'trophy' && (
          <>
            <rect x="4" y="2" width="8" height="6" fill={fill} />
            <rect x="2" y="3" width="2" height="3" fill={fill} />
            <rect x="12" y="3" width="2" height="3" fill={fill} />
            <rect x="6" y="8" width="4" height="3" fill={fill} />
            <rect x="4" y="11" width="8" height="3" fill={fill} />
            <rect x="6" y="4" width="2" height="2" fill={hi} />
          </>
        )}
        {symbol === 'flame' && (
          <>
            <rect x="7" y="1" width="2" height="3" fill={fill} />
            <rect x="5" y="4" width="6" height="4" fill={fill} />
            <rect x="3" y="7" width="10" height="5" fill={fill} />
            <rect x="5" y="12" width="6" height="2" fill={fill} />
            <rect x="6" y="8" width="4" height="4" fill={hi} />
          </>
        )}
        {symbol === 'rocket' && (
          <>
            <rect x="6" y="1" width="4" height="4" fill={fill} />
            <rect x="5" y="5" width="6" height="6" fill={fill} />
            <rect x="2" y="9" width="3" height="3" fill={fill} />
            <rect x="11" y="9" width="3" height="3" fill={fill} />
            <rect x="6" y="11" width="4" height="4" fill={hi} />
          </>
        )}
        {symbol === 'brain' && (
          <>
            <rect x="3" y="4" width="10" height="8" fill={fill} />
            <rect x="5" y="2" width="6" height="2" fill={fill} />
            <rect x="7" y="4" width="2" height="8" fill="#0B0D17" />
            <rect x="4" y="6" width="2" height="2" fill={hi} />
            <rect x="10" y="8" width="2" height="2" fill={hi} />
          </>
        )}
        {symbol === 'eye' && (
          <>
            <rect x="2" y="6" width="12" height="4" fill={fill} />
            <rect x="4" y="4" width="8" height="8" fill={fill} />
            <rect x="6" y="6" width="4" height="4" fill="#0B0D17" />
            <rect x="7" y="6" width="2" height="2" fill={hi} />
          </>
        )}
        {symbol === 'shield' && (
          <>
            <rect x="3" y="2" width="10" height="7" fill={fill} />
            <rect x="4" y="9" width="8" height="3" fill={fill} />
            <rect x="6" y="12" width="4" height="2" fill={fill} />
            <rect x="6" y="4" width="4" height="4" fill={hi} />
          </>
        )}
        {symbol === 'heart' && (
          <>
            <rect x="2" y="4" width="5" height="4" fill={fill} />
            <rect x="9" y="4" width="5" height="4" fill={fill} />
            <rect x="3" y="7" width="10" height="3" fill={fill} />
            <rect x="5" y="10" width="6" height="2" fill={fill} />
            <rect x="7" y="12" width="2" height="2" fill={fill} />
            <rect x="4" y="5" width="2" height="2" fill={hi} />
          </>
        )}
      </svg>
    </div>
  );
}
