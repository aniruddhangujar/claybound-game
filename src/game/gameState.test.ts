import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDialogueIndex,
  advanceSideQuestStatus,
  attemptUnlockGate,
  BOULDER_FLOOR_Y,
  buildRunSummary,
  canEnterPortal,
  clampBoulderX,
  clampBoulderY,
  collectBonusStar,
  collectGoldenKey,
  collectStar,
  computeMovingPlatformProgress,
  computeResponsiveZoom,
  createInitialProgress,
  evaluateJumpExecution,
  formatDuration,
  getObjectiveStatus,
  getZoneName,
  isBoulderActivatingPlate,
  markCompanionNpcMet,
  markNpcMet,
  markPuzzleSolved,
  normalizeLevelRecord,
  openSecretChest,
  quantizeStopMotion,
  recordPermanentDiscovery,
  saveLevelClearRecord,
  steppedWave,
} from './gameState';
import { getLevelZoneName, LEVELS } from './levelData';

test('initial progress starts clean with 0/5 stars and locked gate', () => {
  const p = createInitialProgress();
  assert.equal(p.collectedStarIds.length, 0);
  assert.equal(p.totalStars, 5);
  assert.equal(p.hasKey, false);
  assert.equal(p.metNpc, false);
  assert.equal(p.puzzleSolved, false);
  assert.equal(p.gateUnlocked, false);
  assert.equal(canEnterPortal(p), false);
});

test('star collection deduplicates IDs and caps at 5 stars', () => {
  let p = createInitialProgress();
  const first = collectStar(p, 'star-meadow');
  assert.equal(first.added, true);
  p = first.next;

  const duplicate = collectStar(p, 'star-meadow');
  assert.equal(duplicate.added, false);
  assert.equal(duplicate.next.collectedStarIds.length, 1);

  for (const id of ['star-creek', 'star-cavern', 'star-cliff', 'star-canopy']) {
    const res = collectStar(p, id);
    assert.equal(res.added, true);
    p = res.next;
  }
  assert.equal(p.collectedStarIds.length, 5);

  const overflow = collectStar(p, 'star-extra');
  assert.equal(overflow.added, false);
  assert.equal(overflow.next.collectedStarIds.length, 5);
});

test('ancient gate remains locked until all 5 stars AND golden key are collected', () => {
  let p = createInitialProgress();

  // Attempt with nothing
  const r0 = attemptUnlockGate(p);
  assert.equal(r0.unlocked, false);
  assert.equal(r0.missingStars, 5);
  assert.equal(r0.missingKey, true);

  // Collect all 5 stars but no key
  for (const id of ['s1', 's2', 's3', 's4', 's5']) {
    p = collectStar(p, id).next;
  }
  const rNoKey = attemptUnlockGate(p);
  assert.equal(rNoKey.unlocked, false);
  assert.equal(rNoKey.missingStars, 0);
  assert.equal(rNoKey.missingKey, true);
  assert.equal(canEnterPortal(p), false);

  // Collect key only with 3 stars
  let pKeyOnly = createInitialProgress();
  pKeyOnly = collectStar(pKeyOnly, 's1').next;
  pKeyOnly = collectStar(pKeyOnly, 's2').next;
  pKeyOnly = collectStar(pKeyOnly, 's3').next;
  pKeyOnly = collectGoldenKey(pKeyOnly).next;
  const rMissingStars = attemptUnlockGate(pKeyOnly);
  assert.equal(rMissingStars.unlocked, false);
  assert.equal(rMissingStars.missingStars, 2);
  assert.equal(rMissingStars.missingKey, false);

  // Collect key on top of 5 stars -> unlocks gate & enables portal
  p = collectGoldenKey(p).next;
  const rUnlock = attemptUnlockGate(p);
  assert.equal(rUnlock.unlocked, true);
  assert.equal(rUnlock.next.gateUnlocked, true);
  assert.equal(canEnterPortal(rUnlock.next), true);
});

test('objective tracker updates clearly across each milestone', () => {
  let p = createInitialProgress();
  assert.match(getObjectiveStatus(p).text, /Bramble/i);

  p = markNpcMet(p);
  assert.match(getObjectiveStatus(p).text, /5 more stars/i);

  p = markPuzzleSolved(p);
  assert.equal(getObjectiveStatus(p).step, 3);

  for (const id of ['s1', 's2', 's3', 's4', 's5']) {
    p = collectStar(p, id).next;
  }
  assert.match(getObjectiveStatus(p).text, /Golden Key/i);

  p = collectGoldenKey(p).next;
  assert.match(getObjectiveStatus(p).text, /Unlock the Ancient Gate/i);

  p = attemptUnlockGate(p).next;
  assert.match(getObjectiveStatus(p).text, /Magical Exit Portal/i);
});

test('coyote time and jump buffer fire cleanly on valid frames', () => {
  // Buffered press while airborne, then landing triggers jump
  const airTick = evaluateJumpExecution({
    onGround: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0.1,
    dt: 0.016,
  });
  assert.equal(airTick.shouldJump, false);
  assert.ok(airTick.nextJumpBufferTimer > 0);

  const landTick = evaluateJumpExecution({
    onGround: true,
    coyoteTimer: 0,
    jumpBufferTimer: airTick.nextJumpBufferTimer,
    dt: 0.016,
  });
  assert.equal(landTick.shouldJump, true);
  assert.equal(landTick.nextCoyoteTimer, 0);
  assert.equal(landTick.nextJumpBufferTimer, 0);

  // Coyote window allows jumping just after leaving ledge
  const coyoteJump = evaluateJumpExecution({
    onGround: false,
    coyoteTimer: 0.08,
    jumpBufferTimer: 0.05,
    dt: 0.016,
  });
  assert.equal(coyoteJump.shouldJump, true);
});

test('boulder pressure plate activation detects proximity accurately', () => {
  assert.equal(isBoulderActivatingPlate(1920, 690, 1920, 724), true);
  assert.equal(isBoulderActivatingPlate(1880, 690, 1920, 724), true);
  assert.equal(isBoulderActivatingPlate(1705, 684, 1920, 724), false);
});

test('zone names, duration formatting, responsive zoom, and run summary work reliably', () => {
  assert.equal(getZoneName(180), 'Sunlit Meadow');
  assert.equal(getZoneName(1140), 'Toadstool Creek');
  assert.equal(getZoneName(1920), 'Mossy Cavern');
  assert.equal(getZoneName(2750), 'Canopy Steps');
  assert.equal(getZoneName(3300), 'Ancient Gate Sanctuary');

  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(125), '2:05');

  assert.ok(computeResponsiveZoom(1440, 900) >= 1);
  assert.ok(computeResponsiveZoom(390, 844) >= 0.68);

  let p = createInitialProgress();
  p.elapsedSeconds = 84.3;
  for (const id of ['s1', 's2', 's3', 's4', 's5']) p = collectStar(p, id).next;
  const summary = buildRunSummary(p, 95);
  assert.equal(summary.elapsedSeconds, 84);
  assert.equal(summary.bestTimeSeconds, 84);
});

test('dialogue progression advances through every line and closes after final line', () => {
  assert.deepEqual(advanceDialogueIndex(0, 3), { nextIndex: 1, closed: false });
  assert.deepEqual(advanceDialogueIndex(1, 3), { nextIndex: 2, closed: false });
  assert.deepEqual(advanceDialogueIndex(2, 3), { nextIndex: 0, closed: true });
  assert.deepEqual(advanceDialogueIndex(0, 1), { nextIndex: 0, closed: true });
  assert.deepEqual(advanceDialogueIndex(0, 0), { nextIndex: 0, closed: true });
});

test('boulder corridor clamp prevents soft-locks outside the cavern puzzle zone', () => {
  assert.equal(clampBoulderX(1500, 1655, 1935), 1655);
  assert.equal(clampBoulderX(1780, 1655, 1935), 1780);
  assert.equal(clampBoulderX(2100, 1655, 1935), 1935);
  assert.equal(clampBoulderY(BOULDER_FLOOR_Y + 90), BOULDER_FLOOR_Y);
  assert.equal(clampBoulderY(BOULDER_FLOOR_Y), BOULDER_FLOOR_Y);
  assert.equal(clampBoulderY(660), 660);
});

test('moving platform cycle pauses steadily at both endpoints and eases smoothly between them', () => {
  // Dwell 1.2s at start (0), travel 2.4s to end (1), dwell 1.2s at end (1), travel 2.4s back to start (0)
  assert.equal(computeMovingPlatformProgress(0, 2.4, 1.2), 0);
  assert.equal(computeMovingPlatformProgress(0.8, 2.4, 1.2), 0);
  assert.ok(Math.abs(computeMovingPlatformProgress(2.4, 2.4, 1.2) - 0.5) < 1e-6);
  assert.equal(computeMovingPlatformProgress(3.6, 2.4, 1.2), 1);
  assert.equal(computeMovingPlatformProgress(4.5, 2.4, 1.2), 1);
  assert.ok(Math.abs(computeMovingPlatformProgress(6.0, 2.4, 1.2) - 0.5) < 1e-6);
  assert.equal(computeMovingPlatformProgress(7.2, 2.4, 1.2), 0);
});

test('stop-motion quantization holds discrete claymation frames between ticks', () => {
  assert.equal(quantizeStopMotion(0.0, 8), 0);
  assert.equal(quantizeStopMotion(0.05, 8), 0);
  assert.equal(quantizeStopMotion(0.12, 8), 0);
  assert.equal(quantizeStopMotion(0.125, 8), 0.125);
  assert.equal(quantizeStopMotion(0.24, 8), 0.125);
  assert.equal(quantizeStopMotion(0.25, 8), 0.25);

  // Two moments inside the same 8fps stop-motion frame yield identical steppedWave output
  assert.equal(steppedWave(0.14, 2.0, 0.5, 8), steppedWave(0.22, 2.0, 0.5, 8));
  // Stepping into the next frame changes the wave value
  assert.notEqual(steppedWave(0.14, 2.0, 0.5, 8), steppedWave(0.30, 2.0, 0.5, 8));
});

test('all 3 handcrafted levels have valid stars, puzzles, gate/portal order, and zones', () => {
  assert.equal(LEVELS.length, 3);
  const seenIds = new Set<string>();
  for (const lvl of LEVELS) {
    assert.ok(!seenIds.has(lvl.id));
    seenIds.add(lvl.id);

    // Every level has exactly 5 uniquely named stars inside world bounds
    assert.equal(lvl.stars.length, 5);
    const starIds = new Set(lvl.stars.map((s) => s.id));
    assert.equal(starIds.size, 5);
    for (const s of lvl.stars) {
      assert.ok(s.x > 0 && s.x < lvl.worldWidth);
      assert.ok(s.y > 100 && s.y < 730);
    }

    // Boulder starts within clamp and can reach the pressure plate inside clamp
    assert.ok(lvl.boulderStart.x >= lvl.boulderClamp.minX);
    assert.ok(lvl.boulderStart.x <= lvl.boulderClamp.maxX);
    assert.ok(lvl.pressurePlatePos.x >= lvl.boulderClamp.minX);
    assert.ok(lvl.pressurePlatePos.x <= lvl.boulderClamp.maxX);

    // Key is inside alcove between entry & exit gates; Ancient Gate precedes Exit Portal
    assert.ok(lvl.goldenKeyPos.x > lvl.alcoveGatePos.x);
    assert.ok(lvl.goldenKeyPos.x < lvl.alcoveExitGatePos.x);
    assert.ok(lvl.ancientGatePos.x < lvl.exitPortalPos.x);
    assert.ok(lvl.exitPortalPos.x < lvl.worldWidth);

    // Zones resolve cleanly from spawn to portal
    assert.ok(getLevelZoneName(lvl, lvl.playerSpawn.x).length > 0);
    assert.ok(getLevelZoneName(lvl, lvl.exitPortalPos.x).length > 0);
  }
});

test('saveLevelClearRecord tracks cleared status, best stars, and fastest time per level', () => {
  let recs = saveLevelClearRecord({}, 'toadstool-terrace', 5, 92.4);
  assert.equal(recs['toadstool-terrace'].cleared, true);
  assert.equal(recs['toadstool-terrace'].bestStars, 5);
  assert.equal(recs['toadstool-terrace'].bestTimeSeconds, 92);

  // Slower run keeps faster best time
  recs = saveLevelClearRecord(recs, 'toadstool-terrace', 5, 110);
  assert.equal(recs['toadstool-terrace'].bestTimeSeconds, 92);

  // Faster run updates best time
  recs = saveLevelClearRecord(recs, 'toadstool-terrace', 5, 74.2);
  assert.equal(recs['toadstool-terrace'].bestTimeSeconds, 74);
});

test('secret chests, hidden bonus star, and side quest progression are deduplicated within a run', () => {
  let p = createInitialProgress();

  // Secret chest opens once per run and records its keepsake
  const c1 = openSecretChest(p, 'chest-hollow-teacup', 'hollow-acorn-teacup');
  assert.equal(c1.opened, true);
  assert.deepEqual(c1.next.openedChestIds, ['chest-hollow-teacup']);
  assert.deepEqual(c1.next.runKeepsakeIds, ['hollow-acorn-teacup']);
  p = c1.next;

  const c1Dup = openSecretChest(p, 'chest-hollow-teacup', 'hollow-acorn-teacup');
  assert.equal(c1Dup.opened, false);
  assert.equal(c1Dup.next.runKeepsakeIds.length, 1);

  // Bonus star collects once per run without affecting main 5-star gate count
  const bs1 = collectBonusStar(p);
  assert.equal(bs1.added, true);
  assert.equal(bs1.next.bonusStarCollected, true);
  assert.equal(bs1.next.collectedStarIds.length, 0);
  p = bs1.next;
  assert.equal(collectBonusStar(p).added, false);

  // Side quest advances monotonically: unstarted -> active -> completed
  p = markCompanionNpcMet(p);
  assert.equal(p.metCompanionNpc, true);
  const sqActive = advanceSideQuestStatus(p, 'active');
  assert.equal(sqActive.changed, true);
  p = sqActive.next;
  const sqDone = advanceSideQuestStatus(p, 'completed');
  assert.equal(sqDone.changed, true);
  p = sqDone.next;
  assert.equal(advanceSideQuestStatus(p, 'active').changed, false);
});

test('permanent collection records preserve discoveries across replays and never duplicate or erase achievements', () => {
  // Legacy v2 record migration fills missing new fields cleanly
  const migrated = normalizeLevelRecord({ cleared: true, bestTimeSeconds: 88, bestStars: 5 });
  assert.equal(migrated.cleared, true);
  assert.deepEqual(migrated.discoveredKeepsakeIds, []);
  assert.equal(migrated.bonusStarFound, false);
  assert.equal(migrated.sideQuestDone, false);

  // First discovery saves keepsake & bonus star permanently
  let records = recordPermanentDiscovery({}, 'whispering-hollow', {
    keepsakeId: 'hollow-acorn-teacup',
  }).next;
  const second = recordPermanentDiscovery(records, 'whispering-hollow', {
    keepsakeId: 'hollow-acorn-teacup',
  });
  assert.equal(second.isNewKeepsake, false);
  assert.equal(second.next['whispering-hollow'].discoveredKeepsakeIds.length, 1);

  records = recordPermanentDiscovery(records, 'whispering-hollow', {
    bonusStarFound: true,
    sideQuestDone: true,
  }).next;

  // Replay clear with zero secrets found in the replay run MUST NOT erase prior permanent achievements
  records = saveLevelClearRecord(records, 'whispering-hollow', 5, 120, {
    discoveredKeepsakeIds: [],
    bonusStarFound: false,
    sideQuestDone: false,
  });
  assert.equal(records['whispering-hollow'].cleared, true);
  assert.deepEqual(records['whispering-hollow'].discoveredKeepsakeIds, ['hollow-acorn-teacup']);
  assert.equal(records['whispering-hollow'].bonusStarFound, true);
  assert.equal(records['whispering-hollow'].sideQuestDone, true);

  // Replay discovering second keepsake merges cleanly without duplicating first
  records = saveLevelClearRecord(records, 'whispering-hollow', 5, 79, {
    discoveredKeepsakeIds: ['hollow-acorn-teacup', 'hollow-moss-compass'],
    bonusStarFound: true,
    sideQuestDone: true,
  });
  assert.deepEqual(records['whispering-hollow'].discoveredKeepsakeIds, [
    'hollow-acorn-teacup',
    'hollow-moss-compass',
  ]);
  assert.equal(records['whispering-hollow'].bestTimeSeconds, 79);
});

test('Chapter 1 Whispering Hollow vertical slice has 2 valid secret chests, 1 hidden bonus star, companion NPC, and roaming critter', () => {
  const ch1 = LEVELS[0];
  assert.equal(ch1.id, 'whispering-hollow');
  assert.equal(ch1.audioTheme, 'hollow');
  assert.equal(ch1.secretChests?.length, 2);
  assert.ok(ch1.bonusStar);
  assert.ok(ch1.companionNpc);
  assert.ok(ch1.roamingCritter);

  const keepsakeIds = new Set(ch1.secretChests?.map((c) => c.keepsakeId));
  assert.equal(keepsakeIds.size, 2);
  for (const ch of ch1.secretChests ?? []) {
    assert.ok(ch.x > 0 && ch.x < ch1.worldWidth);
    assert.ok(ch.y > 100 && ch.y <= 730);
  }
  assert.ok(ch1.bonusStar.x > 0 && ch1.bonusStar.x < ch1.worldWidth);
  assert.ok(ch1.roamingCritter.minX < ch1.roamingCritter.maxX);
});

test('Chapter 2 Toadstool Terrace has 2 valid secret chests, 1 hidden bonus star, Toadie NPC, and roaming frog', () => {
  const ch2 = LEVELS[1];
  assert.equal(ch2.id, 'toadstool-terrace');
  assert.equal(ch2.audioTheme, 'terrace');
  assert.equal(ch2.secretChests?.length, 2);
  assert.ok(ch2.bonusStar);
  assert.ok(ch2.companionNpc);
  assert.equal(ch2.companionNpc.portrait, 'toadie');
  assert.ok(ch2.roamingCritter);
  assert.equal(ch2.roamingCritter.species, 'frog');

  const keepsakeIds = new Set(ch2.secretChests?.map((c) => c.keepsakeId));
  assert.equal(keepsakeIds.size, 2);
  for (const ch of ch2.secretChests ?? []) {
    assert.ok(ch.x > 0 && ch.x < ch2.worldWidth);
    assert.ok(ch.y > 100 && ch.y <= 730);
  }
  assert.ok(ch2.bonusStar.x > 0 && ch2.bonusStar.x < ch2.worldWidth);
  assert.ok(ch2.roamingCritter.minX < ch2.roamingCritter.maxX);
});

test('Chapter 3 Starlight Hollow and all 3 chapters have unique keepsakes, chests, bonus stars, companion NPCs, critters, and audio themes', () => {
  const ch3 = LEVELS[2];
  assert.equal(ch3.id, 'starlight-hollow');
  assert.equal(ch3.audioTheme, 'starlight');
  assert.equal(ch3.secretChests?.length, 2);
  assert.ok(ch3.bonusStar);
  assert.ok(ch3.companionNpc);
  assert.equal(ch3.companionNpc.portrait, 'luma');
  assert.ok(ch3.roamingCritter);
  assert.equal(ch3.roamingCritter.species, 'moth');

  const allThemes = new Set<string>();
  const allKeepsakes = new Set<string>();
  const allChestIds = new Set<string>();
  const allBonusStarIds = new Set<string>();
  const allNpcPortraits = new Set<string>();
  const allSpecies = new Set<string>();

  for (const lvl of LEVELS) {
    allThemes.add(lvl.audioTheme);
    assert.equal(lvl.secretChests?.length, 2);
    for (const ch of lvl.secretChests ?? []) {
      assert.ok(ch.x > 0 && ch.x < lvl.worldWidth);
      assert.ok(ch.y > 100 && ch.y <= 730);
      allChestIds.add(ch.id);
      allKeepsakes.add(ch.keepsakeId);
    }
    assert.ok(lvl.bonusStar);
    assert.ok(lvl.bonusStar.x > 0 && lvl.bonusStar.x < lvl.worldWidth);
    allBonusStarIds.add(lvl.bonusStar.id);
    assert.ok(lvl.companionNpc);
    allNpcPortraits.add(lvl.companionNpc.portrait);
    assert.ok(lvl.roamingCritter);
    allSpecies.add(lvl.roamingCritter.species);
  }

  assert.equal(allThemes.size, 3);
  assert.equal(allChestIds.size, 6);
  assert.equal(allKeepsakes.size, 6);
  assert.equal(allBonusStarIds.size, 3);
  assert.equal(allNpcPortraits.size, 3);
  assert.equal(allSpecies.size, 3);
});


