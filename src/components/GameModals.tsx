import React, { useState } from 'react';
import { formatDuration, LevelRecordsMap, RunSummary } from '../game/gameState';
import { DIORAMA_FOREST_ASSET, LEVELS } from '../game/levelData';
import {
  ClayBonusStarIcon,
  ClayChestIcon,
  ClayCloseIcon,
  ClayGitHubIcon,
  ClayGmailIcon,
  ClayKeyIcon,
  ClayLinkedInIcon,
  ClaySoundIcon,
  ClaySparkleIcon,
  ClaySproutTrim,
  ClayStarIcon,
  LevelThemeCharm,
  PipMoodMedallion,
} from './ClayIcons';

interface ModalWrapperProps {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

function ClayModalCard({
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-[540px]',
}: ModalWrapperProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-[#21150e]/50"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={`relative clay-stop-pop w-full ${maxWidthClass}`}>
        <ClaySproutTrim className="absolute -top-4 left-7 w-12 h-7 z-10" />
        <div className="clay-tablet clay-grain w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7">

        <div className="flex items-start justify-between gap-4 pb-3.5">
          <div>
            {subtitle && (
              <div className="text-xs font-extrabold text-[#85583a] tracking-wide mb-0.5">
                {subtitle}
              </div>
            )}
            <h2 className="font-display font-bold text-2xl sm:text-[28px] text-[#362216] leading-tight">
              {title}
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="clay-icon-btn w-11 h-11 cursor-pointer shrink-0"
            >
              <ClayCloseIcon size={17} />
            </button>
          )}
        </div>
        <div className="clay-groove" />
        <div className="mt-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function HowToPlayModal({ onClose }: { onClose: () => void }) {
  return (
    <ClayModalCard title="How to Play" subtitle="Pip's Little Field Guide" onClose={onClose}>
      <div className="space-y-5 text-sm sm:text-[15px] text-[#4a3223] leading-relaxed">
        <div>
          <h3 className="font-display font-bold text-base text-[#41291c] mb-2.5">
            Controls
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="clay-recess flex items-center justify-between gap-3 py-2 px-3">
              <span className="font-bold">Move left / right</span>
              <span className="flex items-center gap-1 shrink-0">
                <span className="clay-keycap">A</span>
                <span className="clay-keycap">D</span>
                <span className="text-xs font-bold text-[#7c5e47] mx-0.5">or</span>
                <span className="clay-keycap">← →</span>
              </span>
            </div>
            <div className="clay-recess flex items-center justify-between gap-3 py-2 px-3">
              <span className="font-bold">Jump</span>
              <span className="clay-keycap">Space</span>
            </div>
            <div className="clay-recess flex items-center justify-between gap-3 py-2 px-3">
              <span className="font-bold">Talk / Read / Unlock</span>
              <span className="clay-keycap">E</span>
            </div>
            <div className="clay-recess flex items-center justify-between gap-3 py-2 px-3">
              <span className="font-bold">Pause / Mute</span>
              <span className="flex items-center gap-1 shrink-0">
                <span className="clay-keycap">Esc</span>
                <span className="clay-keycap">M</span>
              </span>
            </div>
          </div>
        </div>

        <div className="clay-groove" />
        <div className="pt-1">
          <h3 className="font-display font-bold text-base text-[#362216] mb-2.5">
            Three Miniature Realms to Explore
          </h3>
          <ul className="space-y-2.5 font-semibold">
            <li className="flex items-start gap-2.5">
              <ClayStarIcon filled size={23} />
              <span>
                <strong>Collect all 5 smiling stars</strong> perched across mossy hills, springy clay toadstools, and drifting vine rafts in every chapter.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ClayKeyIcon found size={23} />
              <span>
                <strong>Uncover each Hidden Golden Key</strong> — roll the sculpted clay boulder onto the lavender rune pad to open the secret vine nook.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ClayChestIcon found size={23} />
              <span>
                <strong>Explore off the main path</strong> to uncover secret clay chests with keepsakes, a hidden lavender Bonus Star, and optional companion side quests!
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ClaySparkleIcon size={22} />
              <span>
                <strong>Unlock the Ancient Gate</strong> with your 5 stars and Golden Key, then whirl through the lavender portal to journey to the next realm!
              </span>
            </li>
          </ul>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="clay-button px-7 py-2.5 text-sm font-display font-bold cursor-pointer whitespace-nowrap"
          >
            Got It!
          </button>
        </div>
      </div>
    </ClayModalCard>
  );
}

export function CreditsModal({ onClose }: { onClose: () => void }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <ClayModalCard
      title="About CLAYBOUND"
      subtitle="Handcrafted Miniature Diorama"
      onClose={onClose}
      maxWidthClass="max-w-[580px]"
    >
      <div className="space-y-5 text-sm sm:text-[15px] text-[#4a3223] leading-relaxed">
        <div className="overflow-hidden rounded-[26px] bg-[#cbb694] aspect-[16/9] shadow-[inset_0_2px_6px_rgba(255,250,240,0.6),0_10px_22px_rgba(26,15,7,0.34)]">
          {!imgFailed ? (
            <img
              src={DIORAMA_FOREST_ASSET}
              alt="Handmade polymer clay miniature forest diorama"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top scale-[1.06]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#366a38] text-[#fffaf0] font-display font-bold text-lg">
              CLAYBOUND Miniature Diorama
            </div>
          )}
        </div>

        <p className="font-semibold">
          <strong>CLAYBOUND</strong> is an original handmade stop-motion claymation adventure across three cozy chapters — <em>Whispering Hollow</em>, <em>Toadstool Terrace</em>, and <em>Starlight Hollow</em>. Every character pose, mossy platform, toadstool, boulder, cottage, and portal is sculpted with warm tungsten studio lighting, borderless 3D plasticine shading, and stepped stop-motion timing.
        </p>

        <div className="clay-groove" />
        <div className="space-y-1.5">
          <h3 className="font-display font-bold text-base text-[#362216]">
            Technology Stack
          </h3>
          <p className="text-[13px] sm:text-sm font-semibold text-[#5e422e]">
            TypeScript · Phaser 3 (Arcade Physics) · HTML5 Canvas · React 19 · Vite · Tailwind CSS · Web Audio Procedural Synthesizer
          </p>
        </div>

        <div className="clay-groove" />
        <div className="space-y-2">
          <h3 className="font-display font-bold text-base text-[#362216]">
            Creator &amp; Contact
          </h3>
          <nav
            aria-label="Creator contact and social links"
            className="clay-recess px-3 pt-2.5 pb-3.5 flex flex-wrap items-center gap-2.5"
          >
            <a
              href="https://www.linkedin.com/in/aniruddhangujar"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-button-secondary clay-grain inline-flex items-center gap-2 px-3.5 py-1.5 text-[13px] font-extrabold no-underline cursor-pointer whitespace-nowrap"
            >
              <ClayLinkedInIcon size={18} />
              <span>LinkedIn</span>
            </a>
            <a
              href="mailto:aniruddhangujar@gmail.com"
              className="clay-button-secondary clay-grain inline-flex items-center gap-2 px-3.5 py-1.5 text-[13px] font-extrabold no-underline cursor-pointer max-w-full"
            >
              <ClayGmailIcon size={18} />
              <span className="truncate">aniruddhangujar@gmail.com</span>
            </a>
            <a
              href="https://github.com/aniruddhangujar"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-button-secondary clay-grain inline-flex items-center gap-2 px-3.5 py-1.5 text-[13px] font-extrabold no-underline cursor-pointer whitespace-nowrap"
            >
              <ClayGitHubIcon size={18} />
              <span>GitHub</span>
            </a>
          </nav>
        </div>

        <div className="clay-groove" />
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs sm:text-[13px] font-bold text-[#6e503a]">
            Design, Gameplay, Procedural Clay Art &amp; Web Audio · Original Indie Showcase
          </div>
          <button
            type="button"
            onClick={onClose}
            className="clay-button-secondary clay-grain px-6 py-2 text-sm font-display font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </ClayModalCard>
  );
}

export function PauseModal({
  muted,
  currentLevelIndex,
  levelRecords,
  onResume,
  onRestart,
  onSelectLevel,
  onHowToPlay,
  onToggleMute,
  onMainMenu,
}: {
  muted: boolean;
  currentLevelIndex: number;
  levelRecords: LevelRecordsMap;
  onResume: () => void;
  onRestart: () => void;
  onSelectLevel: (index: number) => void;
  onHowToPlay: () => void;
  onToggleMute: () => void;
  onMainMenu: () => void;
}) {
  const currentLevel = LEVELS[currentLevelIndex] ?? LEVELS[0];

  return (
    <ClayModalCard
      title="Paused"
      subtitle={`${currentLevel.chapterLabel} · ${currentLevel.name}`}
      maxWidthClass="max-w-[440px]"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="mb-0.5">
          <PipMoodMedallion mood="curious" size={64} />
        </div>

        <button
          type="button"
          onClick={onResume}
          className="clay-button w-full py-3 text-base font-display font-bold cursor-pointer"
        >
          Resume Adventure
        </button>

        <div className="grid grid-cols-2 gap-2.5 w-full">
          <button
            type="button"
            onClick={onRestart}
            className="clay-button-secondary clay-grain py-2.5 px-3 text-sm font-extrabold cursor-pointer whitespace-nowrap"
          >
            Restart Level
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="clay-button-secondary clay-grain py-2.5 px-3 text-sm font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <ClaySoundIcon muted={muted} size={19} tone="clay" />
            <span>{muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>

        {/* Quick Chapter Switcher inside Pause */}
        <div className="clay-groove w-full my-1" />
        <div className="w-full pt-1">
          <div className="text-xs font-extrabold text-[#75523b] mb-2 text-center">
            Jump to Another Chapter
          </div>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((lvl) => {
              const isCurrent = lvl.index === currentLevelIndex;
              const rec = levelRecords[lvl.id];
              return (
                <button
                  key={lvl.id}
                  type="button"
                  data-selected={isCurrent ? 'true' : 'false'}
                  onClick={() => onSelectLevel(lvl.index)}
                  className="clay-chapter-card clay-grain p-2 flex flex-col items-center text-center gap-1 cursor-pointer"
                >
                  <LevelThemeCharm kind={lvl.themeIcon} size={32} />
                  <span className="font-display font-bold text-xs text-[#41291c] leading-tight">
                    Ch. {lvl.index + 1}
                  </span>
                  <span className="text-[10.5px] font-bold text-[#785942] leading-tight line-clamp-1">
                    {rec?.cleared
                      ? `Cleared ★${rec.bonusStarFound ? '+' : ''}`
                      : lvl.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onHowToPlay}
          className="clay-button-secondary clay-grain w-full py-2.5 text-sm font-extrabold cursor-pointer"
        >
          How to Play
        </button>

        <button
          type="button"
          onClick={onMainMenu}
          className="mt-1 py-1.5 text-sm font-extrabold text-[#75523b] hover:text-[#41291c] underline underline-offset-4 cursor-pointer"
        >
          Return to Main Menu
        </button>
      </div>
    </ClayModalCard>
  );
}

export function VictoryModal({
  summary,
  levelRecords,
  onNextLevel,
  onPlayAgain,
  onMainMenu,
}: {
  summary: RunSummary;
  levelRecords: LevelRecordsMap;
  onNextLevel: () => void;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}) {
  const clearedCount = LEVELS.filter((l) => levelRecords[l.id]?.cleared).length;
  const allCleared = clearedCount >= LEVELS.length;

  return (
    <ClayModalCard
      title={allCleared && !summary.hasNextLevel ? 'All 3 Realms Complete!' : `${summary.levelName} Cleared!`}
      subtitle={`${summary.chapterLabel} · ${clearedCount}/${LEVELS.length} Chapters Complete`}
      maxWidthClass="max-w-[500px]"
    >
      <div className="text-center space-y-5">
        {/* Joyful Celebrating Pip Clay Puppet Medallion + Smiling Stars Showcase */}
        <div className="flex flex-col items-center gap-3 py-1">
          <PipMoodMedallion mood="celebrating" size={78} />
          <div className="flex items-center justify-center gap-2">
            {Array.from({ length: summary.totalStars }).map((_, idx) => (
              <ClayStarIcon
                key={idx}
                filled={idx < summary.starsCollected}
                size={36}
              />
            ))}
          </div>
        </div>

        <p className="text-[15px] font-semibold text-[#4a3223] leading-relaxed">
          {summary.victoryBlurb}
        </p>

        {/* Clean Tabular Mastery Metrics inside Carved Clay Recesses */}
        <div className="clay-groove" />
        <div className="grid grid-cols-3 gap-2.5">
          <div className="clay-recess py-2.5 px-2">
            <div className="text-[11px] font-extrabold text-[#856249]">Forest Stars</div>
            <div className="mt-0.5 font-display font-bold text-xl text-[#41291c] tabular-nums">
              {summary.starsCollected}/{summary.totalStars}
            </div>
          </div>
          <div className="clay-recess py-2.5 px-2">
            <div className="text-[11px] font-extrabold text-[#856249]">Clear Time</div>
            <div className="mt-0.5 font-display font-bold text-xl text-[#41291c] tabular-nums">
              {formatDuration(summary.elapsedSeconds)}
            </div>
          </div>
          <div className="clay-recess py-2.5 px-2">
            <div className="text-[11px] font-extrabold text-[#856249]">Best Time</div>
            <div className="mt-0.5 font-display font-bold text-xl text-[#41291c] tabular-nums">
              {summary.bestTimeSeconds !== null
                ? formatDuration(summary.bestTimeSeconds)
                : '--:--'}
            </div>
          </div>
        </div>

        {/* Optional Secrets & Companion Side Quest Summary */}
        {summary.totalKeepsakes > 0 && (
          <div className="grid grid-cols-3 gap-2.5">
            <div className="clay-recess py-2 px-2 flex flex-col items-center">
              <div className="text-[11px] font-extrabold text-[#856249]">Keepsakes</div>
              <div className="mt-0.5 inline-flex items-center gap-1 font-display font-bold text-base text-[#41291c] tabular-nums">
                <ClayChestIcon found={summary.permanentKeepsakesCount > 0} size={18} />
                <span>
                  {summary.permanentKeepsakesCount}/{summary.totalKeepsakes}
                </span>
              </div>
            </div>
            <div className="clay-recess py-2 px-2 flex flex-col items-center">
              <div className="text-[11px] font-extrabold text-[#856249]">Bonus Star</div>
              <div className="mt-0.5 inline-flex items-center gap-1 font-display font-bold text-base text-[#41291c]">
                <ClayBonusStarIcon found={summary.permanentBonusStarFound} size={18} />
                <span>{summary.permanentBonusStarFound ? 'Found' : 'Hidden'}</span>
              </div>
            </div>
            <div className="clay-recess py-2 px-2 flex flex-col items-center">
              <div className="text-[11px] font-extrabold text-[#856249]">Side Quest</div>
              <div
                className={`mt-0.5 font-display font-bold text-base ${
                  summary.permanentSideQuestDone ? 'text-[#2f6132]' : 'text-[#6e503a]'
                }`}
              >
                {summary.permanentSideQuestDone ? 'Complete ✓' : 'Optional'}
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {summary.hasNextLevel && summary.nextLevelName ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onNextLevel}
                className="clay-button clay-button-moss w-full sm:w-auto px-7 py-3 text-base font-display font-bold cursor-pointer whitespace-nowrap"
              >
                Next: {summary.nextLevelName}
              </button>
              <button
                type="button"
                onClick={onPlayAgain}
                className="clay-button-secondary clay-grain w-full sm:w-auto px-5 py-3 text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                Replay
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="clay-button-secondary clay-grain w-full sm:w-auto px-5 py-3 text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                Chapters
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onPlayAgain}
                className="clay-button clay-button-lavender w-full sm:w-auto px-8 py-3 text-base font-display font-bold cursor-pointer whitespace-nowrap"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="clay-button-secondary clay-grain w-full sm:w-auto px-6 py-3 text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                All Chapters
              </button>
            </>
          )}
        </div>
      </div>
    </ClayModalCard>
  );
}
