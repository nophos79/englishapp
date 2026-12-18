import { getAvatar, getAvatarFrame } from './Avatars';

interface AvatarBadgeProps {
  avatarId: string;
  frameId?: string | null;
  size?: 'sm' | 'md' | 'lg';
  grayscale?: boolean;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { outer: string; inner: string; crown: string }> = {
  sm: {
    outer: 'h-12 w-12 rounded-2xl',
    inner: 'rounded-[13px] text-2xl',
    crown: '-top-2 -right-1.5 text-sm',
  },
  md: {
    outer: 'h-14 w-14 rounded-2xl',
    inner: 'rounded-[13px] text-3xl',
    crown: '-top-2 -right-1.5 text-base',
  },
  lg: {
    outer: 'h-24 w-24 rounded-3xl',
    inner: 'rounded-[20px] text-5xl',
    crown: '-top-3 -right-2 text-2xl',
  },
};

export function AvatarBadge({
  avatarId,
  frameId = 'classic',
  size = 'sm',
  grayscale = false,
}: AvatarBadgeProps) {
  const avatar = getAvatar(avatarId);
  const frame = getAvatarFrame(frameId);
  const sz = SIZE_CLASSES[size];

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${sz.outer} ${frame.ringClass}`}>
      <div
        className={`flex h-full w-full items-center justify-center shadow-inner ${sz.inner} ${avatar.bg} ${
          grayscale ? 'grayscale' : ''
        }`}
      >
        {avatar.emoji}
      </div>
      {frame.id === 'royal' && (
        <span aria-hidden="true" className={`pointer-events-none absolute ${sz.crown} drop-shadow-xs`}>
          👑
        </span>
      )}
      {frame.id === 'diamond' && (
        <span aria-hidden="true" className={`pointer-events-none absolute ${sz.crown} drop-shadow-xs`}>
          💎
        </span>
      )}
      {frame.id === 'mythic' && (
        <span aria-hidden="true" className={`pointer-events-none absolute ${sz.crown} drop-shadow-xs`}>
          ✨
        </span>
      )}
    </div>
  );
}
