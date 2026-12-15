export type GamePhase = 'title' | 'playing' | 'paused' | 'victory';

export type SpeakerPortraitKind =
  | 'bramble'
  | 'sign'
  | 'gate'
  | 'portal'
  | 'milly'
  | 'toadie'
  | 'luma';

export type SideQuestStatus = 'unstarted' | 'active' | 'completed';

export interface DialoguePayload {
  speaker: string;
  role: string;
  lines: string[];
  portrait: SpeakerPortraitKind;
}

/**
 * Temporary run progress for a single playthrough (resets on Start / Restart / Replay).
 */
export interface GameProgress {
  collectedStarIds: string[];
  totalStars: number;
  hasKey: boolean;
  metNpc: boolean;
  metCompanionNpc: boolean;
  puzzleSolved: boolean;
  gateUnlocked: boolean;
  portalReached: boolean;
  elapsedSeconds: number;
  openedChestIds: string[];
  runKeepsakeIds: string[];
  bonusStarCollected: boolean;
  sideQuestStatus: SideQuestStatus;
}

/**
 * Permanent per-chapter collection record persisted in localStorage.
 * Always merged monotonically so replaying a chapter never erases achievements or duplicates rewards.
 */
export interface LevelRecord {
  cleared: boolean;
  bestTimeSeconds: number | null;
  bestStars: number;
  discoveredKeepsakeIds: string[];
  bonusStarFound: boolean;
  sideQuestDone: boolean;
}

export type LevelRecordsMap = Record<string, LevelRecord>;

export interface RunSummary {
  levelIndex: number;
  levelId: string;
  levelName: string;
  chapterLabel: string;
  hasNextLevel: boolean;
  nextLevelName: string | null;
  victoryBlurb: string;
  starsCollected: number;
  totalStars: number;
  elapsedSeconds: number;
  bestTimeSeconds: number | null;
  puzzleSolved: boolean;
  metNpc: boolean;
  keepsakesCollected: number;
  totalKeepsakes: number;
  permanentKeepsakesCount: number;
  bonusStarCollected: boolean;
  permanentBonusStarFound: boolean;
  sideQuestStatus: SideQuestStatus;
  permanentSideQuestDone: boolean;
  sideQuestTitle: string | null;
}

export interface HudSnapshot {
  phase: GamePhase;
  levelIndex: number;
  levelId: string;
  levelName: string;
  chapterLabel: string;
  totalLevels: number;
  starsCollected: number;
  totalStars: number;
  hasKey: boolean;
  metNpc: boolean;
  puzzleSolved: boolean;
  gateUnlocked: boolean;
  keepsakesCollected: number;
  totalKeepsakes: number;
  permanentKeepsakesCount: number;
  bonusStarCollected: boolean;
  permanentBonusStarFound: boolean;
  sideQuestStatus: SideQuestStatus;
  sideQuestTitle: string | null;
  cameraParallaxRatio: number;
  objectiveText: string;
  objectiveStep: number;
  totalObjectiveSteps: number;
  nearbyPrompt: string | null;
  dialogue: DialoguePayload | null;
  dialogueLineIndex: number;
  elapsedSeconds: number;
  zoneName: string;
  runSummary: RunSummary | null;
  toastMessage: string | null;
}

export const TOTAL_STARS = 5;
export const BEST_TIME_STORAGE_KEY = 'claybound_best_time_v1';
export const LEVEL_RECORDS_STORAGE_KEY = 'claybound_level_records_v2';

function dedupeIds(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of list) {
    if (typeof id === 'string' && id.length > 0 && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function normalizeLevelRecord(raw?: Partial<LevelRecord> | null): LevelRecord {
  return {
    cleared: Boolean(raw?.cleared),
    bestTimeSeconds:
      typeof raw?.bestTimeSeconds === 'number' && Number.isFinite(raw.bestTimeSeconds)
        ? raw.bestTimeSeconds
        : null,
    bestStars: typeof raw?.bestStars === 'number' && Number.isFinite(raw.bestStars) ? raw.bestStars : 0,
    discoveredKeepsakeIds: Array.isArray(raw?.discoveredKeepsakeIds)
      ? dedupeIds(raw.discoveredKeepsakeIds)
      : [],
    bonusStarFound: Boolean(raw?.bonusStarFound),
    sideQuestDone: Boolean(raw?.sideQuestDone),
  };
}

/**
 * Monotonically merges an in-run permanent discovery (keepsake, hidden bonus star, or side quest)
 * into persistent chapter records without duplicating rewards or affecting cleared status.
 */
export function recordPermanentDiscovery(
  records: LevelRecordsMap,
  levelId: string,
  patch: {
    keepsakeId?: string;
    bonusStarFound?: boolean;
    sideQuestDone?: boolean;
  }
): { next: LevelRecordsMap; isNewKeepsake: boolean; isNewBonusStar: boolean; isNewSideQuest: boolean } {
  const prev = normalizeLevelRecord(records[levelId]);
  const hasKeepsake = Boolean(
    patch.keepsakeId && prev.discoveredKeepsakeIds.includes(patch.keepsakeId)
  );
  const isNewKeepsake = Boolean(patch.keepsakeId && !hasKeepsake);
  const nextKeepsakes =
    patch.keepsakeId && !hasKeepsake
      ? [...prev.discoveredKeepsakeIds, patch.keepsakeId]
      : prev.discoveredKeepsakeIds;
  const isNewBonusStar = Boolean(patch.bonusStarFound && !prev.bonusStarFound);
  const isNewSideQuest = Boolean(patch.sideQuestDone && !prev.sideQuestDone);

  if (!isNewKeepsake && !isNewBonusStar && !isNewSideQuest) {
    return {
      next: records,
      isNewKeepsake: false,
      isNewBonusStar: false,
      isNewSideQuest: false,
    };
  }

  return {
    isNewKeepsake,
    isNewBonusStar,
    isNewSideQuest,
    next: {
      ...records,
      [levelId]: {
        ...prev,
        discoveredKeepsakeIds: nextKeepsakes,
        bonusStarFound: prev.bonusStarFound || Boolean(patch.bonusStarFound),
        sideQuestDone: prev.sideQuestDone || Boolean(patch.sideQuestDone),
      },
    },
  };
}

export function saveLevelClearRecord(
  records: LevelRecordsMap,
  levelId: string,
  starsCollected: number,
  elapsedSeconds: number,
  extras?: {
    discoveredKeepsakeIds?: string[];
    bonusStarFound?: boolean;
    sideQuestDone?: boolean;
  }
): LevelRecordsMap {
  const rounded = Math.max(1, Math.round(elapsedSeconds));
  const prev = normalizeLevelRecord(records[levelId]);
  const bestTimeSeconds =
    prev.bestTimeSeconds != null ? Math.min(prev.bestTimeSeconds, rounded) : rounded;
  const bestStars = Math.max(prev.bestStars, starsCollected);
  const mergedKeepsakes = dedupeIds([
    ...prev.discoveredKeepsakeIds,
    ...(extras?.discoveredKeepsakeIds ?? []),
  ]);
  return {
    ...records,
    [levelId]: {
      cleared: true,
      bestTimeSeconds,
      bestStars,
      discoveredKeepsakeIds: mergedKeepsakes,
      bonusStarFound: prev.bonusStarFound || Boolean(extras?.bonusStarFound),
      sideQuestDone: prev.sideQuestDone || Boolean(extras?.sideQuestDone),
    },
  };
}

export function loadLevelRecords(): LevelRecordsMap {
  const records: LevelRecordsMap = {};
  try {
    const raw = window.localStorage.getItem(LEVEL_RECORDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object') {
        for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
          if (v && typeof v === 'object') {
            records[k] = normalizeLevelRecord(v as Partial<LevelRecord>);
          }
        }
      }
    }
    // Migrate legacy Level 1 best time if present
    if (!records['whispering-hollow']) {
      const legacy = window.localStorage.getItem(BEST_TIME_STORAGE_KEY);
      if (legacy) {
        const parsedTime = Number(legacy);
        if (Number.isFinite(parsedTime) && parsedTime > 0) {
          records['whispering-hollow'] = normalizeLevelRecord({
            cleared: true,
            bestTimeSeconds: parsedTime,
            bestStars: TOTAL_STARS,
          });
        }
      }
    }
  } catch {
    // Ignore storage restrictions
  }
  return records;
}

export function persistLevelRecords(records: LevelRecordsMap): void {
  try {
    window.localStorage.setItem(LEVEL_RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage restrictions
  }
}

export function createInitialProgress(): GameProgress {
  return {
    collectedStarIds: [],
    totalStars: TOTAL_STARS,
    hasKey: false,
    metNpc: false,
    metCompanionNpc: false,
    puzzleSolved: false,
    gateUnlocked: false,
    portalReached: false,
    elapsedSeconds: 0,
    openedChestIds: [],
    runKeepsakeIds: [],
    bonusStarCollected: false,
    sideQuestStatus: 'unstarted',
  };
}

export function collectStar(progress: GameProgress, starId: string): { next: GameProgress; added: boolean } {
  if (!starId || progress.collectedStarIds.includes(starId)) {
    return { next: progress, added: false };
  }
  if (progress.collectedStarIds.length >= progress.totalStars) {
    return { next: progress, added: false };
  }
  return {
    added: true,
    next: {
      ...progress,
      collectedStarIds: [...progress.collectedStarIds, starId],
    },
  };
}

export function collectBonusStar(progress: GameProgress): { next: GameProgress; added: boolean } {
  if (progress.bonusStarCollected) {
    return { next: progress, added: false };
  }
  return {
    added: true,
    next: {
      ...progress,
      bonusStarCollected: true,
    },
  };
}

export function openSecretChest(
  progress: GameProgress,
  chestId: string,
  keepsakeId: string
): { next: GameProgress; opened: boolean } {
  if (!chestId || progress.openedChestIds.includes(chestId)) {
    return { next: progress, opened: false };
  }
  return {
    opened: true,
    next: {
      ...progress,
      openedChestIds: [...progress.openedChestIds, chestId],
      runKeepsakeIds: progress.runKeepsakeIds.includes(keepsakeId)
        ? progress.runKeepsakeIds
        : [...progress.runKeepsakeIds, keepsakeId],
    },
  };
}

export function advanceSideQuestStatus(
  progress: GameProgress,
  target: SideQuestStatus
): { next: GameProgress; changed: boolean } {
  const rank: Record<SideQuestStatus, number> = { unstarted: 0, active: 1, completed: 2 };
  if (rank[target] <= rank[progress.sideQuestStatus]) {
    return { next: progress, changed: false };
  }
  return {
    changed: true,
    next: {
      ...progress,
      sideQuestStatus: target,
    },
  };
}

export function collectGoldenKey(progress: GameProgress): { next: GameProgress; added: boolean } {
  if (progress.hasKey) {
    return { next: progress, added: false };
  }
  return {
    added: true,
    next: {
      ...progress,
      hasKey: true,
    },
  };
}

export function markNpcMet(progress: GameProgress): GameProgress {
  if (progress.metNpc) return progress;
  return { ...progress, metNpc: true };
}

export function markCompanionNpcMet(progress: GameProgress): GameProgress {
  if (progress.metCompanionNpc) return progress;
  return { ...progress, metCompanionNpc: true };
}

export function markPuzzleSolved(progress: GameProgress): GameProgress {
  if (progress.puzzleSolved) return progress;
  return { ...progress, puzzleSolved: true };
}

export interface GateAttemptResult {
  unlocked: boolean;
  next: GameProgress;
  missingStars: number;
  missingKey: boolean;
  message: string;
}

export function attemptUnlockGate(progress: GameProgress): GateAttemptResult {
  if (progress.gateUnlocked) {
    return {
      unlocked: true,
      next: progress,
      missingStars: 0,
      missingKey: false,
      message: 'The Ancient Gate stands open.',
    };
  }

  const missingStars = Math.max(0, progress.totalStars - progress.collectedStarIds.length);
  const missingKey = !progress.hasKey;

  if (missingStars === 0 && !missingKey) {
    return {
      unlocked: true,
      next: { ...progress, gateUnlocked: true },
      missingStars: 0,
      missingKey: false,
      message: 'Five stars shimmer and the Golden Key turns! The Ancient Gate rises open.',
    };
  }

  const parts: string[] = [];
  if (missingStars > 0) {
    parts.push(`${missingStars} more ${missingStars === 1 ? 'star' : 'stars'}`);
  }
  if (missingKey) {
    parts.push('the hidden Golden Key');
  }

  return {
    unlocked: false,
    next: progress,
    missingStars,
    missingKey,
    message: `The Ancient Gate is sealed. You still need ${parts.join(' and ')}.`,
  };
}

export function canEnterPortal(progress: GameProgress): boolean {
  return (
    progress.gateUnlocked &&
    progress.hasKey &&
    progress.collectedStarIds.length >= progress.totalStars
  );
}

export function getObjectiveStatus(
  progress: GameProgress,
  cavernName = 'Mossy Cavern'
): {
  text: string;
  step: number;
  totalSteps: number;
} {
  const totalSteps = 5;
  const stars = progress.collectedStarIds.length;

  if (progress.portalReached) {
    return { text: 'Journey complete!', step: 5, totalSteps };
  }
  if (progress.gateUnlocked) {
    return { text: 'Step through the Magical Exit Portal', step: 5, totalSteps };
  }
  if (stars >= progress.totalStars && progress.hasKey) {
    return { text: 'Unlock the Ancient Gate', step: 4, totalSteps };
  }
  if (!progress.metNpc && stars === 0) {
    return { text: 'Speak with Bramble & collect 5 Forest Stars', step: 1, totalSteps };
  }
  if (stars < progress.totalStars && !progress.hasKey) {
    const remaining = progress.totalStars - stars;
    return {
      text: `Find ${remaining} more ${remaining === 1 ? 'star' : 'stars'} & the hidden Golden Key`,
      step: progress.puzzleSolved ? 3 : 2,
      totalSteps,
    };
  }
  if (stars < progress.totalStars) {
    const remaining = progress.totalStars - stars;
    return {
      text: `Collect ${remaining} more ${remaining === 1 ? 'Forest Star' : 'Forest Stars'}`,
      step: 3,
      totalSteps,
    };
  }
  return {
    text: `Find the hidden Golden Key in ${cavernName}`,
    step: 3,
    totalSteps,
  };
}

export function getZoneName(playerX: number): string {
  if (playerX < 820) return 'Sunlit Meadow';
  if (playerX < 1560) return 'Toadstool Creek';
  if (playerX < 2460) return 'Mossy Cavern';
  if (playerX < 2920) return 'Canopy Steps';
  return 'Ancient Gate Sanctuary';
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface RunSummaryLevelMeta {
  levelIndex: number;
  levelId: string;
  levelName: string;
  chapterLabel: string;
  hasNextLevel: boolean;
  nextLevelName: string | null;
  victoryBlurb: string;
  totalKeepsakes?: number;
  permanentRecord?: LevelRecord | null;
  sideQuestTitle?: string | null;
}

export function buildRunSummary(
  progress: GameProgress,
  previousBestSeconds: number | null,
  levelMeta?: RunSummaryLevelMeta
): RunSummary {
  const rounded = Math.max(1, Math.round(progress.elapsedSeconds));
  const bestTimeSeconds =
    previousBestSeconds === null ? rounded : Math.min(previousBestSeconds, rounded);
  const perm = normalizeLevelRecord(levelMeta?.permanentRecord);
  const mergedKeepsakes = dedupeIds([...perm.discoveredKeepsakeIds, ...progress.runKeepsakeIds]);

  return {
    levelIndex: levelMeta?.levelIndex ?? 0,
    levelId: levelMeta?.levelId ?? 'whispering-hollow',
    levelName: levelMeta?.levelName ?? 'Whispering Hollow',
    chapterLabel: levelMeta?.chapterLabel ?? 'Chapter 1',
    hasNextLevel: levelMeta?.hasNextLevel ?? false,
    nextLevelName: levelMeta?.nextLevelName ?? null,
    victoryBlurb:
      levelMeta?.victoryBlurb ??
      'Pip unlocked the Ancient Gate and stepped safely through the lavender clay portal! Whispering Hollow glows brightly once again.',
    starsCollected: progress.collectedStarIds.length,
    totalStars: progress.totalStars,
    elapsedSeconds: rounded,
    bestTimeSeconds,
    puzzleSolved: progress.puzzleSolved,
    metNpc: progress.metNpc,
    keepsakesCollected: progress.runKeepsakeIds.length,
    totalKeepsakes: levelMeta?.totalKeepsakes ?? 0,
    permanentKeepsakesCount: mergedKeepsakes.length,
    bonusStarCollected: progress.bonusStarCollected,
    permanentBonusStarFound: perm.bonusStarFound || progress.bonusStarCollected,
    sideQuestStatus: progress.sideQuestStatus,
    permanentSideQuestDone: perm.sideQuestDone || progress.sideQuestStatus === 'completed',
    sideQuestTitle: levelMeta?.sideQuestTitle ?? null,
  };
}

/**
 * Pure platformer jump feel helper: evaluates coyote time + jump buffer.
 */
export function evaluateJumpExecution(params: {
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  dt: number;
  maxCoyoteTime?: number;
}): {
  shouldJump: boolean;
  nextCoyoteTimer: number;
  nextJumpBufferTimer: number;
} {
  const maxCoyote = params.maxCoyoteTime ?? 0.11;
  const nextCoyote = params.onGround ? maxCoyote : Math.max(0, params.coyoteTimer - params.dt);
  const nextBuffer = Math.max(0, params.jumpBufferTimer - params.dt);

  if (nextBuffer > 0 && nextCoyote > 0) {
    return {
      shouldJump: true,
      nextCoyoteTimer: 0,
      nextJumpBufferTimer: 0,
    };
  }

  return {
    shouldJump: false,
    nextCoyoteTimer: nextCoyote,
    nextJumpBufferTimer: nextBuffer,
  };
}

/**
 * Computes responsive camera zoom so the miniature forest fills any screen cleanly.
 */
export function computeResponsiveZoom(viewportWidth: number, viewportHeight: number): number {
  const baseW = 1140;
  const baseH = 660;
  const raw = Math.min(viewportWidth / baseW, viewportHeight / baseH);
  return Math.max(0.68, Math.min(1.28, Number(raw.toFixed(3))));
}

/**
 * Checks if a boulder center sits within the pressure plate activation span.
 */
export function isBoulderActivatingPlate(
  boulderX: number,
  boulderY: number,
  plateX: number,
  plateY: number,
  horizontalTolerance = 46,
  verticalTolerance = 54
): boolean {
  return (
    Math.abs(boulderX - plateX) <= horizontalTolerance &&
    Math.abs(boulderY - plateY) <= verticalTolerance
  );
}

export function advanceDialogueIndex(
  currentIndex: number,
  totalLines: number
): { nextIndex: number; closed: boolean } {
  if (totalLines <= 0 || currentIndex + 1 >= totalLines) {
    return { nextIndex: 0, closed: true };
  }
  return { nextIndex: currentIndex + 1, closed: false };
}

export const BOULDER_FLOOR_Y = 700;

export function clampBoulderX(x: number, minX = 1650, maxX = 1930): number {
  return Math.max(minX, Math.min(maxX, x));
}

export function clampBoulderY(y: number, floorY = BOULDER_FLOOR_Y): number {
  return Math.min(y, floorY);
}

/**
 * Computes normalized [0..1] progress along a moving platform track with
 * calm stationary dwell pauses at both endpoints and smooth cosine easing.
 */
export function computeMovingPlatformProgress(
  elapsedSeconds: number,
  travelSeconds = 2.4,
  dwellSeconds = 1.2
): number {
  const safeTravel = Math.max(0.1, travelSeconds);
  const safeDwell = Math.max(0, dwellSeconds);
  const halfCycle = safeDwell + safeTravel;
  const fullCycle = halfCycle * 2;
  const t = ((elapsedSeconds % fullCycle) + fullCycle) % fullCycle;

  if (t < safeDwell) {
    return 0;
  }
  if (t < halfCycle) {
    const u = (t - safeDwell) / safeTravel;
    return 0.5 - 0.5 * Math.cos(Math.PI * u);
  }
  if (t < halfCycle + safeDwell) {
    return 1;
  }
  const u = (t - halfCycle - safeDwell) / safeTravel;
  return 0.5 + 0.5 * Math.cos(Math.PI * u);
}

/**
 * Quantizes continuous time to an authentic stop-motion framerate (e.g. 8–10 FPS,
 * "animated on twos/threes") so decorative diorama elements tick like real claymation.
 */
export function quantizeStopMotion(timeSeconds: number, fps = 8): number {
  const safeFps = Math.max(1, fps);
  return Math.floor(timeSeconds * safeFps) / safeFps;
}

/**
 * Evaluates a stepped stop-motion sine wave quantized to discrete claymation frames.
 */
export function steppedWave(
  timeSeconds: number,
  speed: number,
  phase = 0,
  fps = 8
): number {
  const qt = quantizeStopMotion(timeSeconds, fps);
  return Math.sin(qt * speed + phase);
}



