import { BarChart3, Bot, BookOpen, Play, Settings, Trophy, UserPlus, Volume2, VolumeX } from 'lucide-react';
import { RippleButton } from './MaterialPrimitives';
import { CSSCOL, NAMES } from '../game/constants';
import { PlayerStatsMap } from '../game/stats';

interface MainMenuProps {
  accent: string;
  soundOn: boolean;
  stats: PlayerStatsMap;
  onPlaySolo: () => void;
  onOpenMultiplayer: () => void;
  onPlayAuto: () => void;
  onOpenSettings: () => void;
  onOpenHighScore: () => void;
  onOpenRules: () => void;
  onToggleSound: () => void;
}

function HeroEmblemSvg() {
  return (
    <svg viewBox="0 0 120 96" className="h-16 w-20 shrink-0 sm:h-20 sm:w-24 lg:h-24 lg:w-28" aria-hidden="true">
      {/* Soft Ground Shadow */}
      <ellipse cx="60" cy="84" rx="44" ry="8" fill="rgba(6, 10, 24, 0.45)" />

      {/* Left Isometric 3D Die */}
      <g transform="translate(14, 14)">
        <polygon points="28,4 52,17 28,30 4,17" fill="#ffffff" />
        <polygon points="4,17 28,30 28,58 4,45" fill="#dfe6f7" />
        <polygon points="52,17 28,30 28,58 52,45" fill="#c3cee8" />
        <circle cx="28" cy="17" r="4.2" fill="#ff3b5c" />
        <circle cx="12" cy="30" r="2.8" fill="#182144" />
        <circle cx="20" cy="44" r="2.8" fill="#182144" />
        <circle cx="36" cy="34" r="2.8" fill="#182144" />
        <circle cx="44" cy="29" r="2.8" fill="#182144" />
        <circle cx="40" cy="42" r="2.8" fill="#182144" />
      </g>

      {/* Right Glossy Rounded Ludo Pawn */}
      <g transform="translate(64, 10)">
        <ellipse cx="24" cy="64" rx="18" ry="7" fill="#d92646" />
        <path d="M9,62 C9,44 16,35 24,35 C32,35 39,44 39,62 Z" fill="#ff3b5c" />
        <circle cx="24" cy="23" r="13" fill="#ff3b5c" />
        <ellipse cx="19" cy="18" rx="4.5" ry="3" transform="rotate(-24 19 18)" fill="rgba(255,255,255,0.45)" />
        <ellipse cx="24" cy="34" rx="10" ry="2.8" fill="#fff9eb" />
      </g>
    </svg>
  );
}

export function MainMenu({
  accent,
  soundOn,
  stats,
  onPlaySolo,
  onOpenMultiplayer,
  onPlayAuto,
  onOpenSettings,
  onOpenHighScore,
  onOpenRules,
  onToggleSound,
}: MainMenuProps) {
  let topTeamIdx = 0;
  let topWins = 0;
  let totalMatches = 0;
  for (let i = 0; i < 4; i++) {
    if (stats[i].wins > topWins) {
      topWins = stats[i].wins;
      topTeamIdx = i;
    }
    if (stats[i].gamesPlayed > totalMatches) {
      totalMatches = stats[i].gamesPlayed;
    }
  }

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col overflow-y-auto bg-gradient-to-b from-[#0b1124]/82 via-[#111830]/58 to-[#0b1124]/88"
      style={{
        paddingTop: 'max(14px, env(safe-area-inset-top, 0px))',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
        paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
      }}
    >
      {/* Top Utility Row */}
      <div className="mx-auto flex w-full max-w-[1040px] items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {CSSCOL.map((c) => (
            <span key={c} className="block h-2 w-6 rounded-full shadow-sm" style={{ backgroundColor: c }} />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <RippleButton
            type="button"
            onClick={onOpenRules}
            aria-label="Game Rules"
            className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-[#161e36]/90 px-3 text-[13px] font-bold text-[#dce4ff] shadow-[0_4px_12px_rgba(0,0,0,0.35)] hover:bg-[#212b4a]"
          >
            <BookOpen className="h-4 w-4 text-[#ffd166]" aria-hidden="true" />
            <span className="whitespace-nowrap">Rules</span>
          </RippleButton>

          <RippleButton
            type="button"
            onClick={onToggleSound}
            aria-label={soundOn ? 'Mute Sound' : 'Unmute Sound'}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl border border-white/12 bg-[#161e36]/90 text-[#eef1ff] shadow-[0_4px_12px_rgba(0,0,0,0.35)] hover:bg-[#212b4a]"
          >
            {soundOn ? (
              <Volume2 className="h-4 w-4 text-[#ffd166]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#aeb6d6]" aria-hidden="true" />
            )}
          </RippleButton>
        </div>
      </div>

      {/* Main Responsive Stage:
          - Mobile (<768px): Portrait stacked vertical layout (Top Title -> Board Peek -> Stacked Buttons)
          - Tablet (768px..1023px): Landscape Split 2-column layout (Left Showcase/HighScore + Right Action Controls)
          - Desktop (>=1024px): Wide Centered layout */}
      <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-between gap-4 py-3 md:justify-center md:gap-7 lg:max-w-[920px] lg:gap-8">
        {/* Large 3D Game Title at Top */}
        <header className="flex flex-col items-center text-center">
          <div className="mb-1 flex items-center justify-center gap-3 sm:gap-4">
            <HeroEmblemSvg />
            <div className="text-left">
              <h1 className="font-display ludo-title-3d m-0 text-[44px] font-black leading-[0.95] tracking-[0.02em] text-balance text-[#ffffff] sm:text-[56px] lg:text-[68px]">
                3D LUDO
              </h1>
              <p className="m-0 mt-1.5 text-[12px] font-bold tracking-wide text-[#c7d2f2] sm:text-[14px]">
                Isometric Board <span aria-hidden="true">·</span> 70 Characters{' '}
                <span aria-hidden="true">·</span> Pass &amp; Play
              </p>
            </div>
          </div>
        </header>

        {/* Responsive Content Stage:
            - Mobile (<md): Portrait layout with stacked buttons at bottom
            - Tablet (md..lg): Landscape split 2-column layout
            - Desktop (lg+): Wide centered layout */}
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12 md:gap-6 lg:mx-auto lg:flex lg:w-full lg:max-w-[780px] lg:flex-col lg:items-stretch lg:gap-5">
          {/* Tablet Landscape Left Split / Desktop Wide Team & High Score Strip */}
          <section
            aria-label="Match Highlights"
            className="hidden rounded-[26px] border border-white/12 bg-[#161e36]/92 p-5 shadow-[0_14px_38px_rgba(0,0,0,0.52)] md:col-span-6 md:flex md:flex-col md:justify-between md:gap-4 lg:order-2 lg:flex-row lg:items-center lg:gap-5 lg:px-6 lg:py-4"
          >
            <div className="lg:hidden">
              <div className="text-[12px] font-bold tracking-wide text-[#aeb6d6]">
                Match Preview
              </div>
              <h2 className="font-display m-0 mt-1 text-[24px] font-extrabold leading-tight text-balance text-[#eef1ff]">
                Four Vibrant Squads Ready
              </h2>
              <p className="m-0 mt-1.5 text-[13px] leading-relaxed text-[#b8c3e6]">
                16 random 3D characters drafted every match across glossy rounded tokens with soft
                shadows and tactile dice rolls.
              </p>
            </div>

            {/* 4-Team Color Showcase Strip */}
            <div className="grid grid-cols-4 gap-2 lg:flex-1">
              {NAMES.map((name, i) => (
                <div
                  key={name}
                  className="flex flex-col items-center gap-1 rounded-2xl bg-[#1e2847] px-2 py-2.5 shadow-[0_4px_10px_rgba(0,0,0,0.28)]"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full shadow-sm"
                    style={{ backgroundColor: CSSCOL[i] }}
                    aria-hidden="true"
                  />
                  <span className="text-[12px] font-bold text-[#eef1ff]">{name}</span>
                  <span className="text-[11px] font-semibold text-[#9aa6cc] tabular-nums">
                    {stats[i].wins}W
                  </span>
                </div>
              ))}
            </div>

            {/* Compact High Score Strip */}
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#111830] px-4 py-3 lg:min-w-[230px]">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 text-[#ffd166]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-semibold text-[#9aa6cc]">Top Team</div>
                  <div className="text-[14px] font-extrabold text-[#eef1ff]">
                    {topWins > 0 ? `${NAMES[topTeamIdx]} · ${topWins}W` : 'No matches yet'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-semibold text-[#9aa6cc]">Played</div>
                <div className="text-[15px] font-extrabold text-[#ffd166] tabular-nums">
                  {totalMatches}
                </div>
              </div>
            </div>
          </section>

          {/* Primary Menu Controls:
              - Mobile: portrait stacked buttons at bottom
              - Tablet: right split column
              - Desktop: wide centered primary command deck */}
          <section
            aria-label="Main Menu Actions"
            className="mx-auto flex w-full max-w-[420px] flex-col gap-3 rounded-[28px] border border-white/12 bg-[#161e36]/94 p-4 shadow-[0_16px_42px_rgba(0,0,0,0.58)] sm:p-5 md:col-span-6 md:max-w-none lg:order-1 lg:p-6"
          >
            {/* Prominent Play Button */}
            <RippleButton
              type="button"
              onClick={onPlaySolo}
              className="flex min-h-[60px] w-full cursor-pointer items-center justify-center gap-3 rounded-2xl px-6 text-[19px] font-black tracking-wide text-[#1a1630] shadow-[0_10px_26px_rgba(0,0,0,0.45)] transition-transform active:scale-[0.98] hover:brightness-105 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166] sm:min-h-[64px] sm:text-[21px]"
              style={{
                backgroundColor: accent,
                boxShadow: '0 10px 26px rgba(0,0,0,0.45), inset 0 -3px 0 rgba(0,0,0,0.18)',
              }}
            >
              <Play className="h-6 w-6 fill-current" aria-hidden="true" />
              <span className="whitespace-nowrap">Play</span>
            </RippleButton>

            {/* Secondary Play Modes + Settings & High Score:
                Mobile: stacked; Tablet: 2x2 grid; Desktop: wide 4-button row */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <RippleButton
                type="button"
                onClick={onOpenMultiplayer}
                className="flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#212b4a] px-4 text-[14px] font-extrabold text-[#ffd166] shadow-[0_4px_12px_rgba(0,0,0,0.3)] hover:bg-[#2a365c] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
              >
                <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Multiplayer</span>
              </RippleButton>

              <RippleButton
                type="button"
                onClick={onPlayAuto}
                className="flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#212b4a] px-4 text-[14px] font-extrabold text-[#eef1ff] shadow-[0_4px_12px_rgba(0,0,0,0.3)] hover:bg-[#2a365c] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
              >
                <Bot className="h-4 w-4 shrink-0 text-[#aeb6d6]" aria-hidden="true" />
                <span className="whitespace-nowrap">Watch AI</span>
              </RippleButton>

              <RippleButton
                type="button"
                onClick={onOpenSettings}
                className="flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#1b2440] px-4 text-[14px] font-bold text-[#eef1ff] shadow-[0_4px_12px_rgba(0,0,0,0.28)] hover:bg-[#253054] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
              >
                <Settings className="h-4 w-4 shrink-0 text-[#19d3ff]" aria-hidden="true" />
                <span className="whitespace-nowrap">Settings</span>
              </RippleButton>

              <RippleButton
                type="button"
                onClick={onOpenHighScore}
                className="flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#1b2440] px-4 text-[14px] font-bold text-[#eef1ff] shadow-[0_4px_12px_rgba(0,0,0,0.28)] hover:bg-[#253054] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
              >
                <BarChart3 className="h-4 w-4 shrink-0 text-[#16c768]" aria-hidden="true" />
                <span className="whitespace-nowrap">
                  High Score{totalMatches > 0 ? ` · ${topWins}` : ''}
                </span>
              </RippleButton>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
