import React from 'react';
import { formatDuration, HudSnapshot } from '../game/gameState';
import { TouchInputState } from '../game/gameBridge';
import {
  ClayArrowIcon,
  ClayBonusStarIcon,
  ClayChestIcon,
  ClayHandIcon,
  ClayKeyIcon,
  ClayMimeKind,
  ClayMimeStrip,
  ClayPauseIcon,
  ClayRestartIcon,
  ClaySoundIcon,
  ClaySparkleIcon,
  ClaySproutTrim,
  ClayStarIcon,
  PipMood,
  PipMoodMedallion,
  SpeakerPortrait,
} from './ClayIcons';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onAdvanceDialogue: () => void;
  onTouchInput: (patch: Partial<TouchInputState>) => void;
  onTouchJump: () => void;
  onTouchInteract: () => void;
}

function derivePipMood(hud: HudSnapshot): PipMood {
  if (hud.gateUnlocked) return 'celebrating';
  if (hud.toastMessage) {
    if (/side quest complete|bonus star|keepsake/i.test(hud.toastMessage)) return 'celebrating';
    if (/splash|rune|golden key/i.test(hud.toastMessage)) return 'surprised';
    if (/collected|kettle|awakens/i.test(hud.toastMessage)) return 'happy';
  }
  if (hud.dialogue?.portrait === 'gate') return 'determined';
  if (
    hud.dialogue?.portrait === 'bramble' ||
    hud.dialogue?.portrait === 'milly' ||
    hud.dialogue?.portrait === 'toadie' ||
    hud.dialogue?.portrait === 'luma'
  ) {
    return 'happy';
  }
  if (hud.starsCollected >= hud.totalStars && hud.hasKey) return 'happy';
  return 'curious';
}

function deriveMimeKind(hud: HudSnapshot): ClayMimeKind {
  const dlg = hud.dialogue;
  if (!dlg) return 'bramble-quest';
  if (dlg.portrait === 'milly' || dlg.portrait === 'toadie' || dlg.portrait === 'luma') {
    return 'side-quest';
  }
  if (hud.starsCollected >= hud.totalStars && hud.hasKey) return 'gate-ready';
  if (/cavern|grotto|vault|rune/i.test(dlg.speaker) || /cavern|grotto|vault/i.test(dlg.role)) {
    return 'boulder-puzzle';
  }
  if (/creek|springs|bounce|viaduct/i.test(dlg.speaker) || /creek|springs|viaduct/i.test(dlg.role)) {
    return 'creek-bounce';
  }
  if (dlg.portrait === 'gate') return 'gate-locked';
  return 'bramble-quest';
}

export function GameHud({
  hud,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  onAdvanceDialogue,
  onTouchInput,
  onTouchJump,
  onTouchInteract,
}: GameHudProps) {
  const dialogue = hud.dialogue;
  const dialogueIndex = hud.dialogueLineIndex;
  const currentLine = dialogue ? dialogue.lines[dialogueIndex] ?? dialogue.lines[0] : null;
  const hasMoreLines = dialogue ? dialogueIndex < dialogue.lines.length - 1 : false;
  const pipMood = derivePipMood(hud);
  const mimeKind = deriveMimeKind(hud);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-3 pb-3 pt-4 sm:px-5 sm:pb-5 sm:pt-6">
      {/* Top Perimeter Row: Cute Expressive Clay HUD Plaque & Hand-Sculpted Utility Buttons */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left Buttercream Clay HUD Plaque with Peeking Sprout & Pip Medallion */}
        <div
          className="relative clay-hud-slab clay-grain px-3.5 py-2.5 sm:px-4 sm:py-3 max-w-[375px] sm:max-w-[454px] flex items-center gap-3 mt-1"
          aria-label="Game status"
        >
          <ClaySproutTrim className="absolute -top-4 left-5 w-11 h-7" />
          <PipMoodMedallion mood={pipMood} size={54} />

          <div className="min-w-0 flex-1">
            {/* Primary Collectibles Row */}
            <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1">
              {/* 5 Smiling Clay Star Sockets */}
              <div
                className="flex items-center gap-1"
                aria-label={`Stars collected: ${hud.starsCollected} of ${hud.totalStars}`}
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: hud.totalStars }).map((_, idx) => (
                    <ClayStarIcon key={idx} filled={idx < hud.starsCollected} size={22} />
                  ))}
                </div>
                <span className="font-display font-bold text-sm sm:text-base text-[#41291c] tabular-nums ml-1">
                  {hud.starsCollected}/{hud.totalStars}
                </span>
              </div>

              <span aria-hidden="true" className="text-[#a88c6c] font-extrabold">·</span>

              {/* Golden Key Status */}
              <div
                className="flex items-center gap-1"
                aria-label={hud.hasKey ? 'Golden Key found' : 'Golden Key hidden'}
              >
                <ClayKeyIcon found={hud.hasKey} size={21} />
                <span className="text-xs font-extrabold text-[#4f3626] whitespace-nowrap">
                  {hud.hasKey ? 'Key Found' : 'Key Hidden'}
                </span>
              </div>

              {/* Optional Secrets Readout (Keepsake Chests & Hidden Bonus Star) */}
              {hud.totalKeepsakes > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#a88c6c] font-extrabold">·</span>
                  <div
                    className="flex items-center gap-1"
                    aria-label={`Secret keepsakes: ${hud.keepsakesCollected} of ${hud.totalKeepsakes}`}
                    title={`Secret Keepsakes (${hud.permanentKeepsakesCount}/${hud.totalKeepsakes} saved)`}
                  >
                    <ClayChestIcon found={hud.keepsakesCollected > 0} size={19} />
                    <span className="text-xs font-extrabold text-[#4f3626] tabular-nums">
                      {hud.keepsakesCollected}/{hud.totalKeepsakes}
                    </span>
                  </div>
                  <div
                    className="flex items-center"
                    aria-label={hud.bonusStarCollected ? 'Hidden bonus star found' : 'Hidden bonus star unfound'}
                    title={hud.bonusStarCollected ? 'Hidden Bonus Star Found' : 'Hidden Bonus Star'}
                  >
                    <ClayBonusStarIcon found={hud.bonusStarCollected} size={19} />
                  </div>
                </>
              )}
            </div>

            {/* Compact Objective Tracker & Chapter/Zone Metadata */}
            <div className="clay-groove my-1.5" />
            <div>
              <p className="text-xs sm:text-[13.5px] font-extrabold text-[#362216] leading-snug">
                {hud.objectiveText}
              </p>
              <div className="mt-0.5 flex items-center flex-wrap gap-x-1.5 text-[11.5px] font-bold text-[#6e503a]">
                <span>{hud.chapterLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{hud.zoneName}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatDuration(hud.elapsedSeconds)}</span>
                {hud.sideQuestTitle && hud.sideQuestStatus !== 'unstarted' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className={hud.sideQuestStatus === 'completed' ? 'text-[#2f6132]' : 'text-[#8e4c2e]'}>
                      {hud.sideQuestStatus === 'completed' ? '✓ ' : ''}
                      {hud.sideQuestTitle}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right Compact Hand-Sculpted Clay Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0 mt-1">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
            className="clay-icon-btn clay-grain cursor-pointer"
          >
            <ClaySoundIcon muted={muted} size={22} />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label="Restart level"
            title="Restart level"
            className="clay-icon-btn clay-grain cursor-pointer"
          >
            <ClayRestartIcon size={21} />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause game"
            title="Pause (Esc)"
            className="clay-icon-btn clay-grain cursor-pointer"
          >
            <ClayPauseIcon size={21} />
          </button>
        </div>
      </div>

      {/* Transient Discovery Toast with Cute Clay Sparkle */}
      {hud.toastMessage && !dialogue && (
        <div className="self-center mt-2">
          <div
            role="status"
            className="clay-hud-slab clay-grain clay-stop-pop px-4 py-2 inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#41291c] tracking-wide"
          >
            <ClaySparkleIcon size={18} />
            <span>{hud.toastMessage}</span>
          </div>
        </div>
      )}

      {/* Bottom Area: Dialogue Plaque OR Nearby Interaction Cue + Mobile Touch Pad */}
      <div className="mt-auto flex flex-col items-center gap-3">
        {/* Charming Sculpted Dialogue Plaque with Corner Sprout & Visual Storytelling Strip */}
        {dialogue && currentLine && (
          <div
            role="dialog"
            aria-label={`Dialogue with ${dialogue.speaker}`}
            className="relative pointer-events-auto clay-tablet clay-grain clay-stop-pop w-full max-w-[650px] p-4 sm:p-5"
          >
            <ClaySproutTrim className="absolute -top-4 right-7 w-11 h-7" />
            <div className="flex items-start gap-3.5 sm:gap-4">
              <SpeakerPortrait kind={dialogue.portrait} />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display font-bold text-xl text-[#41291c]">
                    {dialogue.speaker}
                  </h2>
                  <span className="text-xs font-bold text-[#856249]">
                    {dialogue.role}
                  </span>
                </div>

                {/* Visual Storytelling Pictogram Strip */}
                <ClayMimeStrip
                  kind={mimeKind}
                  starsCollected={hud.starsCollected}
                  hasKey={hud.hasKey}
                />

                <p className="mt-2.5 text-sm sm:text-[15.5px] font-semibold leading-relaxed text-[#432d20]">
                  {currentLine}
                </p>

                <div className="mt-3.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#856249] tabular-nums">
                    {dialogueIndex + 1} / {dialogue.lines.length}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onAdvanceDialogue();
                    }}
                    className="clay-button px-5 py-1.5 text-sm font-display font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {hasMoreLines ? 'Continue (E)' : 'Close (E)'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Nearby Interactable Prompt */}
        {!dialogue && hud.nearbyPrompt && (
          <div className="clay-hud-slab clay-grain clay-stop-pop px-4 py-2 flex items-center gap-2.5 text-xs sm:text-sm font-extrabold text-[#41291c]">
            <span className="clay-keycap">E</span>
            <span>{hud.nearbyPrompt.replace(/^Press E to /i, '')}</span>
          </div>
        )}

        {/* Touch Controls for Mobile / Small Viewports */}
        {!dialogue && (
          <div className="md:hidden w-full flex items-end justify-between px-1 pb-1 pointer-events-auto">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Move left"
                onPointerDown={() => onTouchInput({ left: true })}
                onPointerUp={() => onTouchInput({ left: false })}
                onPointerLeave={() => onTouchInput({ left: false })}
                onPointerCancel={() => onTouchInput({ left: false })}
                className="clay-icon-btn clay-grain w-13 h-13"
              >
                <ClayArrowIcon direction="left" size={24} />
              </button>
              <button
                type="button"
                aria-label="Move right"
                onPointerDown={() => onTouchInput({ right: true })}
                onPointerUp={() => onTouchInput({ right: false })}
                onPointerLeave={() => onTouchInput({ right: false })}
                onPointerCancel={() => onTouchInput({ right: false })}
                className="clay-icon-btn clay-grain w-13 h-13"
              >
                <ClayArrowIcon direction="right" size={24} />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Interact"
                onPointerDown={() => onTouchInteract()}
                className="clay-icon-btn clay-grain w-13 h-13"
              >
                <ClayHandIcon size={23} />
              </button>
              <button
                type="button"
                aria-label="Jump"
                onPointerDown={() => {
                  onTouchInput({ jump: true });
                  onTouchJump();
                }}
                onPointerUp={() => onTouchInput({ jump: false })}
                onPointerLeave={() => onTouchInput({ jump: false })}
                onPointerCancel={() => onTouchInput({ jump: false })}
                className="clay-button w-14 h-14 inline-flex items-center justify-center p-0"
              >
                <ClayArrowIcon direction="up" size={24} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
