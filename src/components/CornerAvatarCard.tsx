import { RippleButton } from './MaterialPrimitives';
import { CSSCOL, NAMES } from '../game/constants';
import { PlayerMode, TeamTokenInfo } from '../game/ludoEngine';

interface CornerAvatarCardProps {
  player: number;
  mode: PlayerMode;
  autoAll: boolean;
  isTurn: boolean;
  isWinner: boolean;
  homeCount: number;
  tokens: TeamTokenInfo[];
  align: 'left' | 'right';
  onClick: () => void;
}

function MascotSvg({ player }: { player: number }) {
  const fill = CSSCOL[player];
  if (player === 0) {
    // Red Team: Crowned Lion/Fox Mascot
    return (
      <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill={fill} />
        <path d="M13 18 L17 10 L24 14 L31 10 L35 18 Z" fill="#ffd166" />
        <circle cx="24" cy="27" r="11" fill="#ffe6d5" />
        <circle cx="19.5" cy="26" r="2.1" fill="#182144" />
        <circle cx="28.5" cy="26" r="2.1" fill="#182144" />
        <polygon points="24,29 21.5,31.5 26.5,31.5" fill="#d93852" />
        <path d="M21 33 Q24 35.5 27 33" fill="none" stroke="#182144" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (player === 1) {
    // Green Team: Emerald Frog/Panda Mascot
    return (
      <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill={fill} />
        <circle cx="16" cy="17" r="5" fill="#d9ffe7" />
        <circle cx="32" cy="17" r="5" fill="#d9ffe7" />
        <ellipse cx="24" cy="27" rx="13" ry="10.5" fill="#e9fff1" />
        <circle cx="16.5" cy="17" r="2.3" fill="#182144" />
        <circle cx="31.5" cy="17" r="2.3" fill="#182144" />
        <circle cx="18" cy="27" r="2" fill="#ff8fa3" opacity="0.7" />
        <circle cx="30" cy="27" r="2" fill="#ff8fa3" opacity="0.7" />
        <path d="M19 29 Q24 33 29 29" fill="none" stroke="#182144" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (player === 2) {
    // Yellow Team: Sunny Duck Mascot
    return (
      <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill={fill} />
        <circle cx="24" cy="25" r="12" fill="#fff7d1" />
        <path d="M21 13 Q24 9 27 13" fill="#fff7d1" />
        <circle cx="19.5" cy="23.5" r="2.1" fill="#182144" />
        <circle cx="28.5" cy="23.5" r="2.1" fill="#182144" />
        <ellipse cx="24" cy="28.5" rx="5.5" ry="3.2" fill="#ff7a29" />
      </svg>
    );
  }
  // Blue Team: Royal Penguin Mascot
  return (
    <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill={fill} />
      <circle cx="24" cy="26" r="12.5" fill="#1a2752" />
      <path d="M15 26 C15 19, 21 19, 24 23 C27 19, 33 19, 33 26 C33 34, 28 37, 24 37 C20 37, 15 34, 15 26 Z" fill="#f5f8ff" />
      <circle cx="19.5" cy="25" r="2" fill="#182144" />
      <circle cx="28.5" cy="25" r="2" fill="#182144" />
      <polygon points="24,27 21,30.5 27,30.5" fill="#ffb703" />
    </svg>
  );
}

export function CornerAvatarCard({
  player,
  mode,
  autoAll,
  isTurn,
  isWinner,
  homeCount,
  tokens,
  align,
  onClick,
}: CornerAvatarCardProps) {
  const pc = CSSCOL[player];
  const isOff = mode === 'off';
  const roleLabel = isOff ? 'Off' : autoAll || mode === 'ai' ? 'AI' : 'You';

  return (
    <RippleButton
      type="button"
      disabled={isOff}
      onClick={onClick}
      aria-label={`${NAMES[player]} (${roleLabel}) - ${homeCount} of 4 home${isTurn ? ', active turn' : ''}`}
      className={`pointer-events-auto flex min-h-[48px] w-[106px] cursor-pointer items-center gap-1.5 rounded-2xl px-2 py-1.5 transition-transform duration-150 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166] disabled:cursor-default disabled:opacity-40 sm:min-h-[56px] sm:w-[166px] sm:gap-2.5 sm:px-2.5 sm:py-2 ${
        align === 'right' ? 'flex-row-reverse text-right' : 'text-left'
      } ${isTurn ? 'scale-[1.03]' : ''}`}
      style={{
        backgroundColor: isTurn ? '#212b4a' : '#161e36EB',
        boxShadow: isTurn
          ? `0 8px 24px rgba(0,0,0,0.55), 0 0 0 2.5px ${pc}`
          : '0 4px 14px rgba(0,0,0,0.42), 0 0 0 1px rgba(255,255,255,0.09)',
      }}
    >
      {/* Avatar Medallion */}
      <div
        className="relative h-8 w-8 shrink-0 rounded-full p-0.5 sm:h-11 sm:w-11"
        style={{
          backgroundColor: isTurn ? pc : 'rgba(255,255,255,0.16)',
        }}
      >
        <MascotSvg player={player} />
      </div>

      {/* Player Name, Role & 4 Token Progress Pips */}
      <div className="min-w-0 flex-1">
        <div
          className={`flex items-center gap-1 ${
            align === 'right' ? 'flex-row-reverse' : ''
          }`}
        >
          <span className="truncate text-[12px] font-extrabold leading-tight text-[#eef1ff] sm:text-[13px]">
            {NAMES[player]}
          </span>
          <span className="hidden shrink-0 text-[11px] font-semibold text-[#9aa6cc] sm:inline">
            {isWinner ? 'Won' : isTurn ? 'Turn' : roleLabel}
          </span>
        </div>

        <div
          className={`mt-1 flex items-center gap-1.5 ${
            align === 'right' ? 'flex-row-reverse' : ''
          }`}
        >
          <div className="hidden flex-1 gap-1 sm:flex" aria-hidden="true">
            {[0, 1, 2, 3].map((slotIdx) => {
              const tk = tokens[slotIdx];
              const atHome = tk && tk.p === 56;
              const onTrack = tk && tk.p >= 0 && tk.p < 56;
              return (
                <span
                  key={slotIdx}
                  className="h-1.5 flex-1 rounded-full"
                  style={{
                    backgroundColor: atHome
                      ? pc
                      : onTrack
                        ? `${pc}78`
                        : 'rgba(255,255,255,0.13)',
                  }}
                />
              );
            })}
          </div>
          <span className="shrink-0 text-[10px] font-bold text-[#c7d0ee] tabular-nums sm:text-[11px]">
            {isOff ? '—' : isTurn ? `Turn · ${homeCount}/4` : `${homeCount}/4`}
          </span>
        </div>
      </div>
    </RippleButton>
  );
}
