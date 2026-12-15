import React, { useCallback, useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { clayAudio } from './game/audio';
import { createClayboundGame } from './game/createGame';
import { ClayboundBridge, TouchInputState } from './game/gameBridge';
import {
  createInitialProgress,
  getObjectiveStatus,
  HudSnapshot,
  LevelRecordsMap,
  loadLevelRecords,
  TOTAL_STARS,
} from './game/gameState';
import { GameHud } from './components/GameHud';
import {
  CreditsModal,
  HowToPlayModal,
  PauseModal,
  VictoryModal,
} from './components/GameModals';
import { TitleOverlay } from './components/TitleOverlay';
import { LevelThemeCharm } from './components/ClayIcons';
import { getLevelConfig, LevelConfig, LEVELS } from './game/levelData';

const FIRST_LEVEL = LEVELS[0];

const INITIAL_HUD: HudSnapshot = (() => {
  const initial = createInitialProgress();
  const obj = getObjectiveStatus(initial, FIRST_LEVEL.zones[2]?.name ?? 'Mossy Cavern');
  return {
    phase: 'title',
    levelIndex: FIRST_LEVEL.index,
    levelId: FIRST_LEVEL.id,
    levelName: FIRST_LEVEL.name,
    chapterLabel: FIRST_LEVEL.chapterLabel,
    totalLevels: LEVELS.length,
    starsCollected: 0,
    totalStars: TOTAL_STARS,
    hasKey: false,
    metNpc: false,
    puzzleSolved: false,
    gateUnlocked: false,
    keepsakesCollected: 0,
    totalKeepsakes: FIRST_LEVEL.secretChests?.length ?? 0,
    permanentKeepsakesCount: 0,
    bonusStarCollected: false,
    permanentBonusStarFound: false,
    sideQuestStatus: 'unstarted',
    sideQuestTitle: FIRST_LEVEL.companionNpc?.sideQuestTitle ?? null,
    cameraParallaxRatio: 0,
    objectiveText: obj.text,
    objectiveStep: obj.step,
    totalObjectiveSteps: obj.totalSteps,
    nearbyPrompt: null,
    dialogue: null,
    dialogueLineIndex: 0,
    elapsedSeconds: 0,
    zoneName: FIRST_LEVEL.zones[0]?.name ?? 'Sunlit Meadow',
    runSummary: null,
    toastMessage: null,
  };
})();

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const bridgeRef = useRef<ClayboundBridge | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const [ready, setReady] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [skyFallback, setSkyFallback] = useState(false);
  const [activeInfoModal, setActiveInfoModal] = useState<'none' | 'howToPlay' | 'credits'>('none');
  const [levelRecords, setLevelRecords] = useState<LevelRecordsMap>(() => loadLevelRecords());
  const [chapterCurtain, setChapterCurtain] = useState<{
    level: LevelConfig;
    closing: boolean;
  } | null>(null);
  const curtainTimerRef = useRef<number | null>(null);
  const curtainExitTimerRef = useRef<number | null>(null);

  const activeLevel = getLevelConfig(hud.levelIndex);

  useEffect(() => {
    setSkyFallback(false);
  }, [activeLevel.backdropAsset]);

  // Refresh saved level records whenever we reach victory, return to title, or discover a permanent keepsake/bonus star
  useEffect(() => {
    if (
      hud.phase === 'victory' ||
      hud.phase === 'title' ||
      hud.phase === 'paused' ||
      hud.permanentKeepsakesCount > 0 ||
      hud.permanentBonusStarFound
    ) {
      setLevelRecords(loadLevelRecords());
    }
  }, [hud.phase, hud.levelIndex, hud.permanentKeepsakesCount, hud.permanentBonusStarFound, hud.sideQuestStatus]);

  const triggerStorybookCurtain = useCallback((targetLevelIndex: number) => {
    const lvl = getLevelConfig(targetLevelIndex);
    if (curtainTimerRef.current !== null) window.clearTimeout(curtainTimerRef.current);
    if (curtainExitTimerRef.current !== null) window.clearTimeout(curtainExitTimerRef.current);

    clayAudio.playChapterTransition();
    setChapterCurtain({ level: lvl, closing: false });

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const holdMs = reducedMotion ? 260 : 620;
    const fadeMs = reducedMotion ? 120 : 320;

    curtainTimerRef.current = window.setTimeout(() => {
      setChapterCurtain((prev) => (prev ? { ...prev, closing: true } : null));
      curtainExitTimerRef.current = window.setTimeout(() => {
        setChapterCurtain(null);
      }, fadeMs);
    }, holdMs);
  }, []);

  useEffect(() => {
    return () => {
      if (curtainTimerRef.current !== null) window.clearTimeout(curtainTimerRef.current);
      if (curtainExitTimerRef.current !== null) window.clearTimeout(curtainExitTimerRef.current);
    };
  }, []);

  // Mirror game state to document.body.dataset.state for predictable transitions & testing
  useEffect(() => {
    const bodyState = hud.phase === 'victory' ? 'gameover' : hud.phase;
    document.body.dataset.state = bodyState;
    if (hud.phase === 'victory') {
      document.body.dataset.outcome = 'victory';
    } else {
      delete document.body.dataset.outcome;
    }
  }, [hud.phase]);

  // Mount Phaser 3 once inside an isolated sibling container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const autostart =
      new URLSearchParams(window.location.search).get('autostart') === '1';

    const bridge = new ClayboundBridge();
    bridgeRef.current = bridge;

    bridge.attachListeners({
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onReady: () => {
        setReady(true);
        if (autostart) {
          document.body.dataset.state = 'playing';
          bridge.startGame();
        }
      },
      onError: (msg) => {
        setBootError(msg);
      },
    });

    try {
      const game = createClayboundGame(container, bridge);
      gameRef.current = game;
    } catch (err) {
      setBootError(
        err instanceof Error
          ? err.message
          : 'Could not initialize the CLAYBOUND game canvas.'
      );
    }

    return () => {
      clayAudio.stopMusic();
      bridge.detachListeners();
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
      bridgeRef.current = null;
    };
  }, []);

  const handlePlay = useCallback(() => {
    setActiveInfoModal('none');
    clayAudio.unlock(true);
    triggerStorybookCurtain(hud.levelIndex);
    document.body.dataset.state = 'playing';
    bridgeRef.current?.startGame();
  }, [hud.levelIndex, triggerStorybookCurtain]);

  const handlePreviewLevel = useCallback((index: number) => {
    clayAudio.playUiClick();
    bridgeRef.current?.selectLevel(index, false);
  }, []);

  const handlePlayLevel = useCallback(
    (index: number) => {
      setActiveInfoModal('none');
      clayAudio.unlock(true);
      clayAudio.playUiClick();
      triggerStorybookCurtain(index);
      document.body.dataset.state = 'playing';
      bridgeRef.current?.selectLevel(index, true);
    },
    [triggerStorybookCurtain]
  );

  const handleNextLevel = useCallback(() => {
    setActiveInfoModal('none');
    clayAudio.unlock(true);
    clayAudio.playUiClick();
    const nextIdx = (hud.levelIndex + 1) % LEVELS.length;
    triggerStorybookCurtain(nextIdx);
    document.body.dataset.state = 'playing';
    bridgeRef.current?.nextLevel();
  }, [hud.levelIndex, triggerStorybookCurtain]);

  const handlePause = useCallback(() => {
    bridgeRef.current?.pauseGame();
  }, []);

  const handleResume = useCallback(() => {
    setActiveInfoModal('none');
    bridgeRef.current?.resumeGame();
  }, []);

  const handleRestart = useCallback(() => {
    setActiveInfoModal('none');
    document.body.dataset.state = 'playing';
    bridgeRef.current?.restartLevel();
  }, []);

  const handleMainMenu = useCallback(() => {
    setActiveInfoModal('none');
    document.body.dataset.state = 'title';
    bridgeRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = clayAudio.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleAdvanceDialogue = useCallback(() => {
    bridgeRef.current?.advanceDialogue();
  }, []);

  const handleTouchInput = useCallback((patch: Partial<TouchInputState>) => {
    bridgeRef.current?.setTouchInput(patch);
  }, []);

  const handleTouchJump = useCallback(() => {
    bridgeRef.current?.triggerTouchJump();
  }, []);

  const handleTouchInteract = useCallback(() => {
    bridgeRef.current?.triggerTouchInteract();
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#2d2219]">
      {/* Full-bleed photographed miniature claymation film-set backdrop for each chapter */}
      {!skyFallback ? (
        <img
          key={activeLevel.id}
          src={activeLevel.backdropAsset}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setSkyFallback(true)}
          data-parallax-step={Math.max(0, Math.min(8, Math.round(hud.cameraParallaxRatio * 8)))}
          className={`pointer-events-none select-none fixed inset-0 w-full h-full object-cover z-0 clay-backdrop-parallax ${
            activeLevel.index === 0
              ? 'object-[50%_22%] clay-backdrop-whispering'
              : activeLevel.index === 1
                ? 'object-[50%_42%] clay-backdrop-terrace'
                : 'object-[50%_38%] clay-backdrop-starlight'
          }`}
        />
      ) : (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-0 bg-gradient-to-b ${activeLevel.fallbackSkyClass}`}
        />
      )}

      {/* Subtle warm tungsten studio depth-of-field glaze so foreground clay sprites pop naturally */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[5] ${
          activeLevel.index === 2 ? 'clay-stage-glaze-night' : 'clay-stage-glaze-warm'
        }`}
      />

      {/* Isolated Phaser 3 HTML5 Canvas Container */}
      <div
        ref={mountRef}
        data-testid="game-canvas-container"
        className="relative z-10 w-full h-full"
      />

      {/* Warm miniature stop-motion cinema lens vignette */}
      <div
        aria-hidden="true"
        className="clay-studio-vignette pointer-events-none fixed inset-0 z-10"
      />

      {/* Sculpted Clay Loading Curtain */}
      {!ready && !bootError && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#d9cbb2]"
        >
          <div className="clay-tablet clay-grain px-9 py-7 text-center">
            <h1 className="font-display font-bold text-3xl text-[#b8462c] tracking-wide drop-shadow-[0_2px_0_rgba(255,248,235,0.85)]">
              CLAYBOUND
            </h1>
            <p className="mt-2 text-sm font-bold text-[#523929]">
              Sculpting our miniature clay realms...
            </p>
          </div>
        </div>
      )}

      {/* Graceful Error Fallback State */}
      {bootError && (
        <div
          role="alert"
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#213726]"
        >
          <div className="clay-tablet clay-grain max-w-md w-full p-7 text-center space-y-4">
            <h1 className="font-display font-bold text-2xl text-[#41291c]">
              Unable to Load Miniature Stage
            </h1>
            <p className="text-sm font-semibold text-[#614230] leading-relaxed">{bootError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="clay-button px-7 py-2.5 text-sm font-display font-bold cursor-pointer"
            >
              Reload Game
            </button>
          </div>
        </div>
      )}

      {/* Title Screen Overlay */}
      {ready && !bootError && hud.phase === 'title' && (
        <TitleOverlay
          muted={muted}
          modalOpen={activeInfoModal !== 'none'}
          selectedLevelIndex={hud.levelIndex}
          levelRecords={levelRecords}
          onSelectLevel={handlePreviewLevel}
          onPlay={handlePlay}
          onHowToPlay={() => {
            clayAudio.playUiClick();
            setActiveInfoModal('howToPlay');
          }}
          onCredits={() => {
            clayAudio.playUiClick();
            setActiveInfoModal('credits');
          }}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Active Gameplay HUD */}
      {ready && !bootError && hud.phase === 'playing' && (
        <GameHud
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onRestart={handleRestart}
          onAdvanceDialogue={handleAdvanceDialogue}
          onTouchInput={handleTouchInput}
          onTouchJump={handleTouchJump}
          onTouchInteract={handleTouchInteract}
        />
      )}

      {/* Pause Modal */}
      {ready && hud.phase === 'paused' && activeInfoModal === 'none' && (
        <PauseModal
          muted={muted}
          currentLevelIndex={hud.levelIndex}
          levelRecords={levelRecords}
          onResume={handleResume}
          onRestart={handleRestart}
          onSelectLevel={handlePlayLevel}
          onHowToPlay={() => {
            clayAudio.playUiClick();
            setActiveInfoModal('howToPlay');
          }}
          onToggleMute={handleToggleMute}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* Level Complete / Victory Modal */}
      {ready && hud.phase === 'victory' && hud.runSummary && (
        <VictoryModal
          summary={hud.runSummary}
          levelRecords={levelRecords}
          onNextLevel={handleNextLevel}
          onPlayAgain={handleRestart}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* How to Play & Credits Modals */}
      {activeInfoModal === 'howToPlay' && (
        <HowToPlayModal
          onClose={() => {
            clayAudio.playUiClick();
            setActiveInfoModal('none');
          }}
        />
      )}
      {activeInfoModal === 'credits' && (
        <CreditsModal
          onClose={() => {
            clayAudio.playUiClick();
            setActiveInfoModal('none');
          }}
        />
      )}

      {/* Storybook Clay-Curtain Chapter Transition Overlay */}
      {chapterCurtain && (
        <div
          aria-live="polite"
          data-closing={chapterCurtain.closing ? 'true' : 'false'}
          className="clay-storybook-curtain pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-6"
        >
          <div className="clay-tablet clay-grain clay-stop-pop px-8 py-6 max-w-[440px] w-full text-center flex flex-col items-center gap-2.5">
            <LevelThemeCharm kind={chapterCurtain.level.themeIcon} size={56} />
            <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#85583a]">
              {chapterCurtain.level.chapterLabel}
            </div>
            <h2 className="font-display font-bold text-3xl text-[#362216] leading-tight">
              {chapterCurtain.level.name}
            </h2>
            <p className="text-sm font-bold text-[#6b4d38]">
              {chapterCurtain.level.subtitle}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
