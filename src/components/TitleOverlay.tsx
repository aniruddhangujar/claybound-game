import React, { useEffect, useRef, useState } from 'react';
import { formatDuration, LevelRecordsMap } from '../game/gameState';
import { LEVELS } from '../game/levelData';
import {
  ClayBonusStarIcon,
  ClayboundLogo,
  ClayChestIcon,
  ClayContactIcon,
  ClayGitHubIcon,
  ClayGmailIcon,
  ClayLinkedInIcon,
  ClaySoundIcon,
  ClayStarIcon,
  LevelThemeCharm,
} from './ClayIcons';

interface TitleOverlayProps {
  muted: boolean;
  modalOpen: boolean;
  selectedLevelIndex: number;
  levelRecords: LevelRecordsMap;
  onSelectLevel: (index: number) => void;
  onPlay: () => void;
  onHowToPlay: () => void;
  onCredits: () => void;
  onToggleMute: () => void;
}

export function TitleOverlay({
  muted,
  modalOpen,
  selectedLevelIndex,
  levelRecords,
  onSelectLevel,
  onPlay,
  onHowToPlay,
  onCredits,
  onToggleMute,
}: TitleOverlayProps) {
  const activeLevel = LEVELS[selectedLevelIndex] ?? LEVELS[0];
  const [contactOpen, setContactOpen] = useState(false);
  const contactRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (modalOpen) setContactOpen(false);
  }, [modalOpen]);

  useEffect(() => {
    if (!contactOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (contactRef.current && !contactRef.current.contains(e.target as Node)) {
        setContactOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContactOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [contactOpen]);

  // Bind Enter and Space on the title screen to launch gameplay directly
  useEffect(() => {
    if (modalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === 'A' ||
          (tag === 'BUTTON' && (target as HTMLButtonElement).dataset.start !== 'true')
        ) {
          return;
        }
        e.preventDefault();
        onPlay();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalOpen, onPlay]);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-7 lg:p-9">
      {/* Top-Right Hand-Sculpted Clay Sound Toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          onToggleMute();
        }}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        title={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
        className="clay-icon-btn clay-grain pointer-events-auto cursor-pointer fixed top-4 right-4 sm:top-7 sm:right-7 z-30"
      >
        <ClaySoundIcon muted={muted} size={23} />
      </button>

      {/* Main Focal Lockup anchored cleanly in the upper-left diorama sky */}
      <div className="pt-0.5 sm:pt-1 max-w-[600px] flex flex-col items-start gap-3">
        <div className="animate-clay-float w-full">
          <ClayboundLogo className="w-[270px] sm:w-[374px] h-auto" />
        </div>

        <p
          className={`text-[14px] sm:text-[15.5px] font-extrabold leading-snug max-w-[44ch] pl-1.5 ${
            activeLevel.index === 2
              ? 'text-[#fffaf0] drop-shadow-[0_2px_5px_rgba(18,12,32,0.92)]'
              : 'text-[#311f13] drop-shadow-[0_1.5px_2px_rgba(255,250,238,0.95)]'
          }`}
        >
          Guide Pip through three sculpted miniature clay realms, gather glowing stars, and awaken each ancient gate.
        </p>

        {/* Adorable 3-Chapter Clay Story Postcards (live background preview on click!) */}
        <div
          className="pointer-events-auto grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-[576px] pt-0.5"
          role="radiogroup"
          aria-label="Choose a chapter"
        >
          {LEVELS.map((lvl) => {
            const isSelected = lvl.index === selectedLevelIndex;
            const rec = levelRecords[lvl.id];
            return (
              <button
                key={lvl.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectLevel(lvl.index);
                }}
                data-selected={isSelected ? 'true' : 'false'}
                className="clay-chapter-card clay-grain px-3 py-2.5 text-left flex items-center gap-2.5 cursor-pointer min-h-[64px]"
              >
                <LevelThemeCharm kind={lvl.themeIcon} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-extrabold text-[#8a5d3f] leading-tight">
                    {lvl.chapterLabel}
                  </div>
                  <div className="font-display font-bold text-[14px] text-[#41291c] leading-tight truncate mt-0.5">
                    {lvl.name}
                  </div>
                  <div className="mt-1 flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] font-bold text-[#6e503c]">
                    {rec?.cleared ? (
                      <>
                        <span className="inline-flex items-center gap-0.5 text-[#2f6132] font-extrabold">
                          <ClayStarIcon filled size={14} />
                          <span className="tabular-nums">
                            {rec.bestStars}/5
                            {rec.bestTimeSeconds != null
                              ? ` · ${formatDuration(rec.bestTimeSeconds)}`
                              : ''}
                          </span>
                        </span>
                        {(lvl.secretChests?.length ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-0.5 tabular-nums">
                            <ClayChestIcon found={(rec.discoveredKeepsakeIds?.length ?? 0) > 0} size={13} />
                            <span>
                              {rec.discoveredKeepsakeIds?.length ?? 0}/{lvl.secretChests?.length ?? 0}
                            </span>
                            {rec.bonusStarFound && <ClayBonusStarIcon found size={13} />}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <span>5 stars · 1 key</span>
                        {(rec?.discoveredKeepsakeIds?.length ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-0.5 tabular-nums text-[#7d4928]">
                            <ClayChestIcon found size={13} />
                            {rec?.discoveredKeepsakeIds?.length}/{lvl.secretChests?.length ?? 2}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Handmade Plump Clay Menu Actions */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-3 pl-0.5 pt-1">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onPlay();
            }}
            className={`clay-button ${
              activeLevel.index === 0
                ? 'clay-button-moss'
                : activeLevel.index === 2
                  ? 'clay-button-lavender'
                  : ''
            } px-7 py-3 text-[17px] font-display font-bold tracking-wide cursor-pointer whitespace-nowrap shrink-0`}
          >
            Play {activeLevel.name}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onHowToPlay();
            }}
            className="clay-button-secondary clay-grain px-5 py-2.5 text-[14px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
          >
            How to Play
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onCredits();
            }}
            className="clay-button-secondary clay-grain px-5 py-2.5 text-[14px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
          >
            Credits
          </button>
        </div>
      </div>

      {/* Bottom Safe Margin: Single flat borderless inline control hint & expandable Contact button */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs sm:text-[13px] font-bold tracking-wide text-[#fffaf0] drop-shadow-[0_2px_4px_rgba(24,14,8,0.92)]">
          A / D or Arrows Move · Space Jump · E Interact · Esc Pause
        </p>

        <div ref={contactRef} className="relative pointer-events-auto shrink-0">
          {contactOpen && (
            <nav
              id="clay-contact-drawer"
              aria-label="Creator contact and social links"
              className="absolute bottom-full right-0 mb-2.5 flex flex-col items-end gap-2 lg:bottom-0 lg:right-full lg:mb-0 lg:mr-2 lg:flex-row lg:items-center"
            >
              <a
                href="https://www.linkedin.com/in/aniruddhangujar"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.currentTarget.blur()}
                className="clay-button-secondary clay-grain clay-contact-item clay-contact-delay-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold no-underline cursor-pointer whitespace-nowrap"
              >
                <ClayLinkedInIcon size={16} />
                <span>LinkedIn</span>
              </a>
              <a
                href="mailto:aniruddhangujar@gmail.com"
                onClick={(e) => e.currentTarget.blur()}
                className="clay-button-secondary clay-grain clay-contact-item clay-contact-delay-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold no-underline cursor-pointer max-w-[calc(100vw-2rem)]"
              >
                <ClayGmailIcon size={16} />
                <span className="truncate">aniruddhangujar@gmail.com</span>
              </a>
              <a
                href="https://github.com/aniruddhangujar"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.currentTarget.blur()}
                className="clay-button-secondary clay-grain clay-contact-item clay-contact-delay-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold no-underline cursor-pointer whitespace-nowrap"
              >
                <ClayGitHubIcon size={16} />
                <span>GitHub</span>
              </a>
            </nav>
          )}

          <button
            type="button"
            aria-expanded={contactOpen}
            aria-controls="clay-contact-drawer"
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur();
              setContactOpen((prev) => !prev);
            }}
            className="clay-button-secondary clay-grain inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap"
          >
            <ClayContactIcon size={16} />
            <span>Contact</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
              className={`shrink-0 transition-transform duration-150 ${
                contactOpen ? '-rotate-90 lg:rotate-180' : 'rotate-90 lg:rotate-0'
              }`}
            >
              <path
                d="M7.5 2.5 L4 6 L7.5 9.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
