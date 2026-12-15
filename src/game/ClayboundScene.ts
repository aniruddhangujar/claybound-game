import Phaser from 'phaser';
import { clayAudio } from './audio';
import { generateAllClayTextures, registerClayAnimations } from './clayTextures';
import { ClayboundBridge, TouchInputState } from './gameBridge';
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
  DialoguePayload,
  evaluateJumpExecution,
  GamePhase,
  GameProgress,
  getObjectiveStatus,
  HudSnapshot,
  isBoulderActivatingPlate,
  LevelRecord,
  loadLevelRecords,
  markCompanionNpcMet,
  markNpcMet,
  markPuzzleSolved,
  normalizeLevelRecord,
  openSecretChest,
  persistLevelRecords,
  quantizeStopMotion,
  recordPermanentDiscovery,
  RunSummary,
  saveLevelClearRecord,
  steppedWave,
} from './gameState';
import {
  getLevelConfig,
  getLevelZoneName,
  LevelConfig,
  LEVELS,
  RoamingCritterDef,
  SecretChestDef,
  WORLD_HEIGHT,
} from './levelData';

interface SwayPropRuntime {
  sprite: Phaser.GameObjects.Image;
  amplitude: number;
  speed: number;
  phase: number;
}

interface SmokePuffRuntime {
  sprite: Phaser.GameObjects.Image;
  phase: number;
}

interface CozyCloudRuntime {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  speed: number;
  phase: number;
}

interface FloatingHeartRuntime {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  life: number;
  maxLife: number;
}

interface MovingPlatformRuntime {
  sprite: Phaser.Physics.Arcade.Image;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  durationMs: number;
  prevX: number;
  prevY: number;
}

interface StarRuntime {
  id: string;
  label: string;
  sprite: Phaser.Physics.Arcade.Sprite;
  baseY: number;
  collected: boolean;
}

interface SporeMote {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  speed: number;
  phase: number;
  driftX: number;
}

interface ReactiveFlowerRuntime {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  speed: number;
  phase: number;
  bendAngle: number;
  rustleCooldown: number;
}

interface SecretChestRuntime {
  def: SecretChestDef;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  opened: boolean;
}

interface RoamingCritterRuntime {
  def: RoamingCritterDef;
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Image;
  dir: 1 | -1;
  pauseTimer: number;
  hopTimer: number;
  chirpCooldown: number;
}

interface SceneInitData {
  levelIndex?: number;
  startImmediately?: boolean;
}

export class ClayboundScene extends Phaser.Scene {
  private bridge: ClayboundBridge;
  private levelIndex = 0;
  private level: LevelConfig = getLevelConfig(0);
  private startImmediatelyOnCreate = false;
  private hasEmittedReady = false;

  private phase: GamePhase = 'title';
  private progress: GameProgress = createInitialProgress();
  private permanentRecord: LevelRecord = normalizeLevelRecord(null);
  private runSummary: RunSummary | null = null;
  private activeDialogue: DialoguePayload | null = null;
  private dialogueLineIndex = 0;
  private toastMessage: string | null = null;
  private toastTimer = 0;

  // Player & movement state
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow: Phaser.GameObjects.Image | null = null;
  private facingRight = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private wasOnGround = false;
  private landingAnimTimer = 0;
  private interactAnimTimer = 0;
  private celebrateAnimTimer = 0;
  private surprisedAnimTimer = 0;
  private footstepTimer = 0;
  private titleTime = 0;
  private portalCelebrating = false;
  private launchedByMushroom = false;

  // World & interactive objects
  private staticGroup!: Phaser.Physics.Arcade.StaticGroup;
  private movingPlatforms: MovingPlatformRuntime[] = [];
  private ridingPlatform: MovingPlatformRuntime | null = null;
  private platformClock = 0;
  private bouncyMushrooms: { sprite: Phaser.Physics.Arcade.Sprite; boost: number }[] = [];
  private starItems: StarRuntime[] = [];
  private bonusStarSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private bonusStarBaseY = 0;
  private bonusStarCollectedRun = false;
  private secretChests: SecretChestRuntime[] = [];
  private keySprite!: Phaser.Physics.Arcade.Sprite;
  private npcSprite!: Phaser.GameObjects.Sprite;
  private companionNpcSprite: Phaser.GameObjects.Sprite | null = null;
  private roamingCritter: RoamingCritterRuntime | null = null;
  private boulder!: Phaser.Physics.Arcade.Image;
  private boulderShadow: Phaser.GameObjects.Image | null = null;
  private pressurePlate!: Phaser.GameObjects.Image;
  private puzzleBridge!: Phaser.Physics.Arcade.Image;
  private alcoveBlocker!: Phaser.Physics.Arcade.Image;
  private alcoveExitBlocker!: Phaser.Physics.Arcade.Image;
  private vineCurtain!: Phaser.GameObjects.Image;
  private gateArch!: Phaser.GameObjects.Image;
  private gateDoor!: Phaser.Physics.Arcade.Image;
  private gateTopBlocker!: Phaser.GameObjects.Rectangle;
  private gateStarLights: Phaser.GameObjects.Image[] = [];
  private portalSprite!: Phaser.GameObjects.Sprite;
  private signSprites: { id: string; x: number; y: number; dialogue: DialoguePayload; sprite: Phaser.GameObjects.Image }[] = [];
  private waterRects: Phaser.Geom.Rectangle[] = [];

  // Stop-motion diorama & atmosphere
  private stopMotionClock = 0;
  private swayProps: SwayPropRuntime[] = [];
  private reactiveFlowers: ReactiveFlowerRuntime[] = [];
  private smokePuffs: SmokePuffRuntime[] = [];
  private cozyClouds: CozyCloudRuntime[] = [];
  private floatingHearts: FloatingHeartRuntime[] = [];
  private spores: SporeMote[] = [];
  private dustPool: { sprite: Phaser.GameObjects.Image; vx: number; vy: number; life: number; maxLife: number }[] = [];

  // Input state
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    esc: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
  };
  private touchInput: TouchInputState = { left: false, right: false, jump: false, interact: false };
  private prevJumpHeld = false;
  private prevInteractHeld = false;
  private lastHudHash = '';
  private lastWholeSecond = -1;

  constructor(bridge: ClayboundBridge) {
    super({ key: 'ClayboundScene' });
    this.bridge = bridge;
  }

  public init(data?: SceneInitData): void {
    const nextIdx =
      typeof data?.levelIndex === 'number'
        ? Math.max(0, Math.min(LEVELS.length - 1, Math.floor(data.levelIndex)))
        : this.levelIndex;
    this.levelIndex = nextIdx;
    this.level = getLevelConfig(this.levelIndex);
    this.startImmediatelyOnCreate = Boolean(data?.startImmediately);

    // Clear all per-level runtime collections cleanly before scene rebuild
    this.phase = 'title';
    this.progress = createInitialProgress();
    this.permanentRecord = normalizeLevelRecord(loadLevelRecords()[this.level.id]);
    this.runSummary = null;
    this.activeDialogue = null;
    this.dialogueLineIndex = 0;
    this.toastMessage = null;
    this.toastTimer = 0;
    this.playerShadow = null;
    this.facingRight = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.wasOnGround = false;
    this.landingAnimTimer = 0;
    this.interactAnimTimer = 0;
    this.celebrateAnimTimer = 0;
    this.surprisedAnimTimer = 0;
    this.footstepTimer = 0;
    this.titleTime = 0;
    this.portalCelebrating = false;
    this.launchedByMushroom = false;

    this.movingPlatforms = [];
    this.ridingPlatform = null;
    this.platformClock = 0;
    this.bouncyMushrooms = [];
    this.starItems = [];
    this.bonusStarSprite = null;
    this.bonusStarBaseY = 0;
    this.bonusStarCollectedRun = false;
    this.secretChests = [];
    this.companionNpcSprite = null;
    this.roamingCritter = null;
    this.boulderShadow = null;
    this.gateStarLights = [];
    this.signSprites = [];
    this.waterRects = [];
    this.stopMotionClock = 0;
    this.swayProps = [];
    this.reactiveFlowers = [];
    this.smokePuffs = [];
    this.cozyClouds = [];
    this.floatingHearts = [];
    this.spores = [];
    this.dustPool = [];
    this.touchInput = { left: false, right: false, jump: false, interact: false };
    this.prevJumpHeld = false;
    this.prevInteractHeld = false;
    this.lastHudHash = '';
    this.lastWholeSecond = -1;
  }

  public preload(): void {
    // Procedural polymer-clay textures are sculpted synchronously in create()
  }

  public create(): void {
    generateAllClayTextures(this);
    registerClayAnimations(this);
    clayAudio.setChapterTheme(this.level.audioTheme);

    this.physics.world.setBounds(0, 0, this.level.worldWidth, WORLD_HEIGHT);

    this.buildBackdropAndParallax();
    this.buildWorldTerrain();
    this.buildScenery();
    this.buildInteractiveElements();
    this.buildPlayer();
    this.buildDustPool();
    this.buildAtmosphereSpores();
    this.setupPhysicsCollisions();
    this.setupInput();
    this.setupCamera();
    this.registerBridgeController();

    this.scale.on('resize', this.handleResize, this);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('keydown', this.handleWindowKeyDown);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
      window.removeEventListener('blur', this.handleWindowBlur);
      window.removeEventListener('keydown', this.handleWindowKeyDown);
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      this.bridge.unregisterController();
    });

    if (this.startImmediatelyOnCreate) {
      this.startImmediatelyOnCreate = false;
      this.startGame();
    } else {
      this.emitHudSnapshot(true);
    }

    if (!this.hasEmittedReady) {
      this.hasEmittedReady = true;
      this.bridge.emitReady();
    }
  }

  private buildBackdropAndParallax(): void {
    // Let the full-bleed photographed miniature clay diorama sets shine directly behind the stage!
    // Add only a delicate soft atmospheric studio horizon mist right behind the foreground ground
    // so playable clay platforms separate cleanly with authentic macro-lens depth of field.
    const mistGfx = this.add.graphics().setDepth(-14).setScrollFactor(0);
    const camW = this.scale.width;
    const camH = this.scale.height;
    const mistColor = this.level.index === 2 ? 0x26203a : 0x3b2a1c;
    mistGfx.fillGradientStyle(mistColor, mistColor, mistColor, mistColor, 0, 0, 0.24, 0.24);
    mistGfx.fillRect(-120, camH - 250, camW + 240, 270);

    // Sculpted dark clay creek-bed trough behind creek water
    const cb = this.level.creekBed;
    const creekBed = this.add.graphics().setDepth(-3);
    creekBed.fillStyle(0x281d15, 1);
    creekBed.fillRect(cb.x, cb.y, cb.width, cb.height);

    // Sculpted 3D matte clay cavern mound inside Zone 3 (soft layered studio shading, zero flat edges)
    const cav = this.level.cavernBackdrop;
    const caveBg = this.add.graphics().setDepth(-8);
    // Soft outer ambient shadow halo
    caveBg.fillStyle(0x1a110b, 0.32);
    caveBg.fillRoundedRect(cav.outerX - 8, cav.outerY - 4, cav.outerW + 16, cav.outerH + 10, {
      tl: 52,
      tr: 52,
      bl: 0,
      br: 0,
    });
    // Warm top-lit sculpted earthen clay outer shell
    caveBg.fillStyle(cav.outerColor, 1);
    caveBg.fillRoundedRect(cav.outerX, cav.outerY, cav.outerW, cav.outerH, {
      tl: 46,
      tr: 46,
      bl: 0,
      br: 0,
    });
    // Subtle warm tungsten key-light rim along top crest of cavern mound
    caveBg.fillStyle(0x9a7d60, 0.22);
    caveBg.fillRoundedRect(cav.outerX + 10, cav.outerY + 4, cav.outerW - 20, 22, {
      tl: 34,
      tr: 34,
      bl: 12,
      br: 12,
    });
    // Recessed matte cavern interior
    caveBg.fillStyle(cav.innerColor, 1);
    caveBg.fillRoundedRect(cav.innerX, cav.innerY, cav.innerW, cav.innerH, {
      tl: 36,
      tr: 36,
      bl: 0,
      br: 0,
    });
    // Deep hidden key nook alcove
    caveBg.fillStyle(cav.alcoveColor, 1);
    caveBg.fillRoundedRect(cav.alcoveX, cav.alcoveY, cav.alcoveW, cav.alcoveH, {
      tl: 24,
      tr: 24,
      bl: 0,
      br: 0,
    });
  }


  private buildWorldTerrain(): void {
    this.staticGroup = this.physics.add.staticGroup();

    // Main ground segments (seamless 160x192 sculpted clay earth -> walkable top at y = 730)
    for (const seg of this.level.groundSegments) {
      const tile = this.staticGroup.create(seg.x, seg.y, seg.texture) as Phaser.Physics.Arcade.Image;
      const sx = seg.scaleX ?? 1;
      const sy = seg.scaleY ?? 1;
      tile.setScale(sx === 1 ? 1.015 : sx, sy);
      tile.setDepth(0);
      tile.refreshBody();
      const body = tile.body as Phaser.Physics.Arcade.StaticBody;
      body.y += 10;
      body.height -= 10;
    }

    // Elevated platforms, flush wooden bridges, and cave rock
    for (const plat of this.level.staticPlatforms) {
      const tile = this.staticGroup.create(plat.x, plat.y, plat.texture) as Phaser.Physics.Arcade.Image;
      tile.setScale(plat.scaleX ?? 1, plat.scaleY ?? 1);
      tile.setDepth(1);
      tile.refreshBody();
      const body = tile.body as Phaser.Physics.Arcade.StaticBody;
      body.y += 6;
      body.height -= 6;
      if (plat.oneWay) {
        body.checkCollision.down = false;
        body.checkCollision.left = false;
        body.checkCollision.right = false;
      }
    }

    // Rippling clay creek water
    for (const wz of this.level.creekWaterZones) {
      for (let i = 0; i < wz.count; i++) {
        const wx = wz.x + i * 156;
        const wSprite = this.add
          .sprite(wx, wz.y - 30, 'water_clay_0')
          .setOrigin(0, 0)
          .setScale(1, 1.1)
          .setDepth(-1);
        wSprite.play('clay-water-flow');
      }
    }
    for (const r of this.level.waterSplashRects) {
      this.waterRects.push(new Phaser.Geom.Rectangle(r.x, r.y, r.width, r.height));
    }

    // Moving enchanted platforms with visible handcrafted clay pulley tracks & wooden end pegs
    const trackGfx = this.add.graphics().setDepth(-2);
    for (const mp of this.level.movingPlatforms) {
      const endX = mp.x + mp.dx;
      const endY = mp.y + mp.dy;

      trackGfx.lineStyle(7, 0x4f3524, 0.72);
      trackGfx.lineBetween(mp.x, mp.y + 2, endX, endY + 2);
      trackGfx.lineStyle(3, 0x9b7a56, 0.88);
      trackGfx.lineBetween(mp.x, mp.y + 1, endX, endY + 1);

      for (const [px, py] of [[mp.x, mp.y + 2], [endX, endY + 2]]) {
        trackGfx.fillStyle(0x4b3121, 1);
        trackGfx.fillCircle(px, py, 8);
        trackGfx.fillStyle(0xd9be93, 1);
        trackGfx.fillCircle(px - 1, py - 1, 4.5);
      }

      const img = this.physics.add.image(mp.x, mp.y, 'platform_moving').setDepth(2);
      const body = img.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.setDirectControl(true);
      body.setFriction(1, 0);
      body.setSize(134, 26);
      body.setOffset(3, 5);
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      this.movingPlatforms.push({
        sprite: img,
        startX: mp.x,
        startY: mp.y,
        dx: mp.dx,
        dy: mp.dy,
        durationMs: mp.durationMs,
        prevX: mp.x,
        prevY: mp.y,
      });
    }
  }

  private buildScenery(): void {
    // 1. Cozy miniature clay clouds drifting in stepped stop-motion across the sky
    for (const c of this.level.cozyClouds) {
      const cloud = this.add
        .image(c.x, c.y, 'clay_cloud_0')
        .setScale(c.scale)
        .setAlpha(0.92)
        .setDepth(-16);
      this.cozyClouds.push({
        sprite: cloud,
        baseX: c.x,
        baseY: c.y,
        speed: c.speed,
        phase: c.phase,
      });
    }

    // 2. Cozy miniature terracotta Shepherd Clay Cottage + stepped cotton-ball chimney smoke
    const cottage = this.level.cozyCottagePos;
    this.add
      .image(cottage.x, cottage.y, 'clay_cottage')
      .setOrigin(0.5, 1)
      .setDepth(-4);

    for (let i = 0; i < 4; i++) {
      const puff = this.add
        .image(cottage.chimneyX, cottage.chimneyY, `clay_smoke_${i % 3}`)
        .setDepth(-5)
        .setAlpha(0.82);
      this.smokePuffs.push({ sprite: puff, phase: i / 4 });
    }

    // 3. Hand-rolled crooked wooden clay picket fences
    for (const f of this.level.cozyFences) {
      this.add.image(f.x, f.y, 'clay_fence').setOrigin(0.5, 1).setDepth(-2);
    }

    // 4. Festive handmade clay bunting pennants fluttering in stop-motion
    for (const b of this.level.cozyBunting) {
      const bunting = this.add
        .sprite(b.x, b.y, 'clay_bunting_0')
        .setAngle(b.angle)
        .setDepth(-1);
      bunting.play('clay-bunting-sway');
    }

    // 5. Cozy clay campfire & terracotta kettle beside Bramble's camp
    const campfirePos = this.level.cozyCampfirePos;
    const campfire = this.add
      .sprite(campfirePos.x, campfirePos.y, 'clay_campfire_0')
      .setOrigin(0.5, 1)
      .setDepth(1);
    campfire.play('clay-campfire-burn');

    // 6. Handcrafted trees, flowers, mushrooms, lanterns, and rocks
    this.level.sceneryProps.forEach((prop, idx) => {
      const img = this.add
        .image(prop.x, prop.y, prop.texture)
        .setOrigin(0.5, 1)
        .setScale(prop.scale ?? 1)
        .setDepth(prop.depth ?? -2);
      if (prop.flipX) img.setFlipX(true);

      if (prop.texture === 'flower_lavender' || prop.texture === 'flower_gold') {
        this.reactiveFlowers.push({
          sprite: img,
          baseX: prop.x,
          baseY: prop.y,
          speed: 2.3 + (idx % 3) * 0.4,
          phase: idx * 0.9,
          bendAngle: 0,
          rustleCooldown: 0,
        });
      } else if (prop.texture === 'tree_pine' || prop.texture === 'tree_oak') {
        this.swayProps.push({
          sprite: img,
          amplitude: 1.4,
          speed: 1.3 + (idx % 4) * 0.25,
          phase: idx * 1.15,
        });
      }
    });

    // 7. Plump clay garden robins perched & chirping on fences and signposts
    for (const r of this.level.cozyRobins) {
      const robin = this.add
        .sprite(r.x, r.y, 'clay_robin_0')
        .setOrigin(0.5, 1)
        .setFlipX(r.flipX)
        .setDepth(2);
      robin.play('clay-robin-chirp');
    }

    // 8. Signboards
    for (const s of this.level.signboards) {
      const sprite = this.add.image(s.x, s.y, 'signboard').setOrigin(0.5, 1).setDepth(1);
      this.signSprites.push({ ...s, sprite });
    }
  }

  private buildInteractiveElements(): void {
    // 1. Bouncy Terracotta Toadstools
    for (const bm of this.level.bouncyMushrooms) {
      const shroom = this.physics.add
        .sprite(bm.x, bm.y - 34, 'mushroom_bouncy')
        .setDepth(3);
      const body = shroom.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.setSize(68, 24);
      body.setOffset(12, 16);
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      this.bouncyMushrooms.push({ sprite: shroom, boost: bm.boostVelocity });
    }

    // 2. Five Collectible Forest Stars
    for (const s of this.level.stars) {
      const sprite = this.physics.add.sprite(s.x, s.y, 'clay_star_0').setDepth(6);
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setCircle(20, 9, 9);
      sprite.play('clay-star-wobble');
      this.starItems.push({ id: s.id, label: s.label, sprite, baseY: s.y, collected: false });
    }

    // 3. Hidden Golden Key inside Secret Mossy Alcove
    this.keySprite = this.physics.add
      .sprite(this.level.goldenKeyPos.x, this.level.goldenKeyPos.y, 'clay_key_0')
      .setDepth(6);
    const keyBody = this.keySprite.body as Phaser.Physics.Arcade.Body;
    keyBody.setAllowGravity(false);
    keyBody.setCircle(21, 10, 10);
    this.keySprite.play('clay-key-bob');

    // 4. Friendly NPC Bramble + tabletop studio contact shadow
    this.add
      .image(this.level.npcPos.x, this.level.npcPos.y - 2, 'clay_contact_shadow')
      .setScale(0.95, 0.85)
      .setAlpha(0.55)
      .setDepth(3);
    this.npcSprite = this.add
      .sprite(this.level.npcPos.x, this.level.npcPos.y, 'npc_bramble_0')
      .setOrigin(0.5, 1)
      .setDepth(4);
    this.npcSprite.play('npc-bramble-idle');

    // 4b. Chapter Companion NPC (optional side quest & folklore)
    if (this.level.companionNpc) {
      const comp = this.level.companionNpc;
      this.add
        .image(comp.x, comp.y - 2, 'clay_contact_shadow')
        .setScale(0.88, 0.8)
        .setAlpha(0.52)
        .setDepth(3);
      this.companionNpcSprite = this.add
        .sprite(comp.x, comp.y, comp.textureKey)
        .setOrigin(0.5, 1)
        .setDepth(4);
      this.companionNpcSprite.play(comp.animKey);
    }

    // 4c. Secret Sculpted Clay Treasure Chests (Keepsakes)
    for (const chestDef of this.level.secretChests ?? []) {
      const shadow = this.add
        .image(chestDef.x, chestDef.y - 2, 'clay_contact_shadow')
        .setScale(0.86, 0.72)
        .setAlpha(0.48)
        .setDepth(3);
      const sprite = this.add
        .image(chestDef.x, chestDef.y, 'clay_chest_closed')
        .setOrigin(0.5, 1)
        .setDepth(4);
      this.secretChests.push({
        def: chestDef,
        sprite,
        shadow,
        opened: false,
      });
    }

    // 4d. Hidden Bonus Star (off-path exploration reward)
    if (this.level.bonusStar) {
      const bs = this.level.bonusStar;
      this.bonusStarBaseY = bs.y;
      this.bonusStarSprite = this.physics.add
        .sprite(bs.x, bs.y, 'clay_bonus_star_0')
        .setDepth(6);
      const bsBody = this.bonusStarSprite.body as Phaser.Physics.Arcade.Body;
      bsBody.setAllowGravity(false);
      bsBody.setCircle(20, 9, 9);
      this.bonusStarSprite.play('clay-bonus-star-wobble');
    }

    // 4e. Roaming Miniature Clay Critter
    if (this.level.roamingCritter) {
      const cr = this.level.roamingCritter;
      const startX = (cr.minX + cr.maxX) * 0.5;
      const shadowY = cr.species === 'moth' ? GROUND_TOP_Y_FALLBACK : cr.y - 2;
      const shadow = this.add
        .image(startX, shadowY, 'clay_contact_shadow')
        .setScale(cr.species === 'moth' ? 0.52 : 0.68, 0.62)
        .setAlpha(cr.species === 'moth' ? 0.28 : 0.48)
        .setDepth(4);
      const sprite = this.add
        .sprite(startX, cr.y, cr.textureKey)
        .setOrigin(0.5, 1)
        .setDepth(5);
      sprite.play(cr.animKey);
      this.roamingCritter = {
        def: cr,
        sprite,
        shadow,
        dir: 1,
        pauseTimer: 0,
        hopTimer: 0,
        chirpCooldown: 0,
      };
    }

    // 5. Environmental Puzzle: Pressure Plate + Pushable Boulder + Stone Bridge + Secret Alcove Gate
    this.pressurePlate = this.add
      .image(this.level.pressurePlatePos.x, this.level.pressurePlatePos.y, 'pressure_plate_off')
      .setOrigin(0.5, 0.78)
      .setDepth(2);

    this.boulderShadow = this.add
      .image(this.level.boulderStart.x, BOULDER_FLOOR_Y + 28, 'clay_contact_shadow')
      .setScale(1.02, 0.9)
      .setAlpha(0.55)
      .setDepth(4);

    this.boulder = this.physics.add
      .image(this.level.boulderStart.x, BOULDER_FLOOR_Y, 'clay_boulder')
      .setDepth(5);
    const bBody = this.boulder.body as Phaser.Physics.Arcade.Body;
    bBody.setCircle(30, 6, 6);
    bBody.setAllowGravity(false);
    bBody.setImmovable(true);
    bBody.pushable = false;
    bBody.setDragX(420);
    bBody.setMaxVelocity(175, 0);
    bBody.setBounce(0, 0);
    bBody.setCollideWorldBounds(true);

    // Rising stone puzzle bridge
    this.puzzleBridge = this.physics.add
      .image(this.level.puzzleBridgePos.x, this.level.puzzleBridgePos.startY, 'platform_stone')
      .setDepth(2);
    const pbBody = this.puzzleBridge.body as Phaser.Physics.Arcade.Body;
    pbBody.setAllowGravity(false);
    pbBody.setImmovable(true);
    pbBody.setSize(146, 26);
    pbBody.setOffset(3, 5);
    pbBody.checkCollision.down = false;
    pbBody.checkCollision.left = false;
    pbBody.checkCollision.right = false;

    // Stone slabs guarding both ends of the hidden key alcove
    this.alcoveBlocker = this.physics.add
      .image(this.level.alcoveGatePos.x, this.level.alcoveGatePos.closedY, 'cave_rock')
      .setScale(0.38, 1.15)
      .setDepth(3);
    const abBody = this.alcoveBlocker.body as Phaser.Physics.Arcade.Body;
    abBody.setAllowGravity(false);
    abBody.setImmovable(true);

    this.alcoveExitBlocker = this.physics.add
      .image(this.level.alcoveExitGatePos.x, this.level.alcoveExitGatePos.closedY, 'cave_rock')
      .setScale(0.34, 1.24)
      .setDepth(3);
    const aebBody = this.alcoveExitBlocker.body as Phaser.Physics.Arcade.Body;
    aebBody.setAllowGravity(false);
    aebBody.setImmovable(true);

    // Translucent hanging moss vines hiding the Golden Key nook
    this.vineCurtain = this.add
      .image(this.level.vineCurtainPos.x, this.level.vineCurtainPos.y, 'vine_curtain')
      .setDepth(9)
      .setAlpha(0.95);

    // 6. Ancient Locked Gate
    const gatePos = this.level.ancientGatePos;
    this.gateArch = this.add
      .image(gatePos.x, gatePos.y, 'gate_arch')
      .setDepth(4);

    this.gateDoor = this.physics.add
      .image(gatePos.x, gatePos.y + 30, 'gate_door')
      .setDepth(3);
    const gdBody = this.gateDoor.body as Phaser.Physics.Arcade.Body;
    gdBody.setAllowGravity(false);
    gdBody.setImmovable(true);
    gdBody.setSize(68, 168);

    this.gateTopBlocker = this.add
      .rectangle(gatePos.x, 240, 68, 520, 0x000000, 0)
      .setDepth(1);
    this.physics.add.existing(this.gateTopBlocker, true);

    const socketOffsets = [
      { dx: -38, dy: -70 },
      { dx: -19, dy: -84 },
      { dx: 0, dy: -89 },
      { dx: 19, dy: -84 },
      { dx: 38, dy: -70 },
    ];
    this.gateStarLights = socketOffsets.map((so) =>
      this.add
        .image(gatePos.x + so.dx, gatePos.y + so.dy, 'clay_star_0')
        .setScale(0.36)
        .setDepth(5)
        .setVisible(false)
    );

    // 7. Magical Exit Portal
    this.portalSprite = this.add
      .sprite(this.level.exitPortalPos.x, this.level.exitPortalPos.y, 'exit_portal_0')
      .setDepth(3);
    this.portalSprite.play('exit-portal-spin');
  }

  private buildPlayer(): void {
    this.playerShadow = this.add
      .image(this.level.playerSpawn.x, this.level.playerSpawn.y + 44, 'clay_contact_shadow')
      .setScale(0.84, 0.78)
      .setAlpha(0.54)
      .setDepth(6);

    this.player = this.physics.add
      .sprite(this.level.playerSpawn.x, this.level.playerSpawn.y, 'pip_idle_0')
      .setDepth(7)
      .setScale(1.12);
    this.player.setCollideWorldBounds(true);

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(28, 60);
    body.setOffset(26, 28);
    body.setMaxVelocity(320, 760);
    this.player.play('pip-idle');
  }

  private buildDustPool(): void {
    for (let i = 0; i < 28; i++) {
      const sprite = this.add.image(-200, -200, 'clay_dust').setDepth(8).setVisible(false);
      this.dustPool.push({ sprite, vx: 0, vy: 0, life: 0, maxLife: 0.4 });
    }
  }

  private spawnDustBurst(x: number, y: number, count: number, tint?: number): void {
    let spawned = 0;
    for (const p of this.dustPool) {
      if (p.life <= 0) {
        p.life = 0.28 + Math.random() * 0.24;
        p.maxLife = p.life;
        p.vx = (Math.random() - 0.5) * 120;
        p.vy = -30 - Math.random() * 90;
        p.sprite.setPosition(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 8);
        p.sprite.setScale(0.55 + Math.random() * 0.55);
        p.sprite.setAlpha(0.92);
        p.sprite.setVisible(true);
        if (tint !== undefined) p.sprite.setTint(tint);
        else p.sprite.clearTint();
        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  private buildAtmosphereSpores(): void {
    const count = this.levelIndex === 2 ? 26 : 18;
    for (let i = 0; i < count; i++) {
      const bx = 90 + (i / count) * (this.level.worldWidth - 180) + (Math.random() - 0.5) * 120;
      const by = 220 + Math.random() * 440;
      const sprite = this.add
        .image(bx, by, 'spore_mote')
        .setDepth(8)
        .setScale(0.55 + Math.random() * 0.55)
        .setAlpha(0.45 + Math.random() * 0.35);
      this.spores.push({
        sprite,
        baseX: bx,
        baseY: by,
        speed: 0.5 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        driftX: 14 + Math.random() * 20,
      });
    }
  }

  private setupPhysicsCollisions(): void {
    this.physics.add.collider(this.player, this.staticGroup);
    this.physics.add.collider(this.player, this.puzzleBridge);
    this.physics.add.collider(this.player, this.alcoveBlocker);
    this.physics.add.collider(this.player, this.alcoveExitBlocker);
    this.physics.add.collider(this.player, this.gateDoor);
    this.physics.add.collider(this.player, this.gateTopBlocker);

    for (const mp of this.movingPlatforms) {
      this.physics.add.collider(this.player, mp.sprite, () => {
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        const mpBody = mp.sprite.body as Phaser.Physics.Arcade.Body;
        if ((pBody.blocked.down || pBody.touching.down) && pBody.bottom <= mpBody.top + 14) {
          this.ridingPlatform = mp;
        }
      });
    }

    this.physics.add.collider(this.player, this.boulder);

    for (const bm of this.bouncyMushrooms) {
      this.physics.add.collider(this.player, bm.sprite, () => {
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        if (pBody.touching.down || pBody.blocked.down) {
          this.ridingPlatform = null;
          this.launchedByMushroom = true;
          pBody.setVelocityY(bm.boost);
          clayAudio.playJump(true);
          this.spawnDustBurst(bm.sprite.x, bm.sprite.y - 10, 8, 0xf2c968);
          bm.sprite.setTexture('mushroom_bouncy_squish');
          this.time.delayedCall(150, () => {
            bm.sprite.setTexture('mushroom_bouncy');
          });
        }
      });
    }

    for (const item of this.starItems) {
      this.physics.add.overlap(this.player, item.sprite, () => {
        if (item.collected || this.phase !== 'playing') return;
        item.collected = true;
        const { next, added } = collectStar(this.progress, item.id);
        if (!added) return;
        this.progress = next;

        clayAudio.playStarCollect(this.progress.collectedStarIds.length);
        this.celebrateAnimTimer = 0.56;
        this.spawnDustBurst(item.sprite.x, item.sprite.y, 12, 0xf4cf65);
        this.updateGateStarSockets();
        this.showToast(`Collected ${item.label}! (${this.progress.collectedStarIds.length}/5)`);

        const sBody = item.sprite.body as Phaser.Physics.Arcade.Body;
        sBody.enable = false;
        this.tweens.add({
          targets: item.sprite,
          y: item.sprite.y - 42,
          scale: 1.45,
          alpha: 0,
          duration: 360,
          ease: 'Back.easeOut',
          onComplete: () => item.sprite.setVisible(false),
        });
        this.emitHudSnapshot(true);
      });
    }

    // Optional Hidden Bonus Star overlap (persists permanently without erasing or duplicating)
    if (this.bonusStarSprite && this.level.bonusStar) {
      const bonusDef = this.level.bonusStar;
      const bonusSprite = this.bonusStarSprite;
      this.physics.add.overlap(this.player, bonusSprite, () => {
        if (this.bonusStarCollectedRun || this.phase !== 'playing') return;
        this.bonusStarCollectedRun = true;
        const { next, added } = collectBonusStar(this.progress);
        if (!added) return;
        this.progress = next;

        const existing = loadLevelRecords();
        const merged = recordPermanentDiscovery(existing, this.level.id, { bonusStarFound: true });
        if (merged.isNewBonusStar) {
          persistLevelRecords(merged.next);
        }
        this.permanentRecord = normalizeLevelRecord(merged.next[this.level.id]);

        clayAudio.playBonusStar();
        this.celebrateAnimTimer = 0.72;
        this.spawnDustBurst(bonusSprite.x, bonusSprite.y, 16, 0xe8b6f2);
        this.spawnClayHeart(bonusSprite.x, bonusSprite.y - 24);
        this.showToast(
          merged.isNewBonusStar
            ? `Found Hidden Bonus Star: ${bonusDef.label}!`
            : `Re-collected ${bonusDef.label} (already in collection)!`
        );

        const bsBody = bonusSprite.body as Phaser.Physics.Arcade.Body;
        bsBody.enable = false;
        this.tweens.add({
          targets: bonusSprite,
          y: bonusSprite.y - 48,
          scale: 1.55,
          alpha: 0,
          duration: 420,
          ease: 'Back.easeOut',
          onComplete: () => bonusSprite.setVisible(false),
        });
        this.emitHudSnapshot(true);
      });
    }

    this.physics.add.overlap(this.player, this.keySprite, () => {
      if (this.progress.hasKey || this.phase !== 'playing') return;
      const { next, added } = collectGoldenKey(this.progress);
      if (!added) return;
      this.progress = next;

      clayAudio.playKeyCollect();
      this.celebrateAnimTimer = 0.62;
      this.spawnDustBurst(this.keySprite.x, this.keySprite.y, 16, 0xf7d872);
      this.showToast('Found the Hidden Golden Key!');

      const kBody = this.keySprite.body as Phaser.Physics.Arcade.Body;
      kBody.enable = false;
      this.tweens.add({
        targets: this.keySprite,
        y: this.keySprite.y - 46,
        scale: 1.5,
        alpha: 0,
        duration: 420,
        ease: 'Back.easeOut',
        onComplete: () => this.keySprite.setVisible(false),
      });
      this.emitHudSnapshot(true);
    });
  }

  private setupInput(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.keys = {
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT, false),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT, false),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D, false),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP, false),
      e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E, false),
      esc: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC, false),
      p: kb.addKey(Phaser.Input.Keyboard.KeyCodes.P, false),
      m: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M, false),
    };
  }

  private handleWindowKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;

    if (e.code === 'Escape') {
      if (this.activeDialogue) {
        e.preventDefault();
        this.closeDialogue();
        return;
      }
      if (this.phase === 'playing') {
        e.preventDefault();
        this.pauseGame();
      } else if (this.phase === 'paused') {
        e.preventDefault();
        this.resumeGame();
      }
      return;
    }

    if (e.code === 'KeyP') {
      if (this.activeDialogue) return;
      if (this.phase === 'playing') this.pauseGame();
      else if (this.phase === 'paused') this.resumeGame();
      return;
    }

    if (e.code === 'KeyM') {
      clayAudio.toggleMute();
      return;
    }

    if (this.phase !== 'playing' || this.portalCelebrating) return;

    if (e.code === 'KeyE') {
      e.preventDefault();
      if (this.activeDialogue) {
        this.advanceDialogue();
      } else {
        this.handleInteractPress();
      }
      return;
    }

    if ((e.code === 'Space' || e.code === 'Enter') && this.activeDialogue) {
      e.preventDefault();
      this.advanceDialogue();
      return;
    }

    if (
      !this.activeDialogue &&
      (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp')
    ) {
      e.preventDefault();
      this.jumpBufferTimer = 0.13;
    }
  };

  private setupCamera(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.level.worldWidth, WORLD_HEIGHT);
    const zoom = computeResponsiveZoom(this.scale.width, this.scale.height);
    cam.setZoom(zoom);
    cam.centerOn(this.level.titleCameraFocus.x, this.level.titleCameraFocus.y);
  }

  private handleResize(): void {
    if (!this.cameras?.main) return;
    const zoom = computeResponsiveZoom(this.scale.width, this.scale.height);
    this.cameras.main.setZoom(zoom);
  }

  private clearAllInputs(): void {
    this.touchInput = { left: false, right: false, jump: false, interact: false };
    this.prevJumpHeld = false;
    this.prevInteractHeld = false;
    this.jumpBufferTimer = 0;
    if (this.input?.keyboard) {
      this.input.keyboard.resetKeys();
    }
  }

  private handleWindowBlur = (): void => {
    this.clearAllInputs();
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearAllInputs();
    }
  };

  private registerBridgeController(): void {
    this.bridge.registerController({
      startGame: (levelIndex?: number) => this.startGame(levelIndex),
      selectLevel: (levelIndex: number, startImmediately?: boolean) =>
        this.selectLevel(levelIndex, Boolean(startImmediately)),
      nextLevel: () => this.nextLevel(),
      pauseGame: () => this.pauseGame(),
      resumeGame: () => this.resumeGame(),
      restartLevel: () => this.restartLevel(),
      returnToTitle: () => this.returnToTitle(),
      advanceDialogue: () => this.advanceDialogue(),
      closeDialogue: () => this.closeDialogue(),
      setTouchInput: (patch) => {
        this.touchInput = { ...this.touchInput, ...patch };
      },
      triggerTouchJump: () => {
        if (this.activeDialogue) {
          this.advanceDialogue();
          return;
        }
        this.jumpBufferTimer = 0.13;
      },
      triggerTouchInteract: () => {
        if (this.activeDialogue) {
          this.advanceDialogue();
          return;
        }
        this.handleInteractPress();
      },
    });
  }

  private selectLevel(levelIndex: number, startImmediately: boolean): void {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(levelIndex)));
    if (safeIdx === this.levelIndex && !startImmediately && this.phase === 'title') {
      return;
    }
    this.clearAllInputs();
    this.physics.world.resume();
    if (!startImmediately) {
      clayAudio.pauseMusic();
    }
    this.scene.restart({ levelIndex: safeIdx, startImmediately });
  }

  private nextLevel(): void {
    const nextIdx = (this.levelIndex + 1) % LEVELS.length;
    this.selectLevel(nextIdx, true);
  }

  private startGame(levelIndex?: number): void {
    if (typeof levelIndex === 'number' && levelIndex !== this.levelIndex) {
      this.selectLevel(levelIndex, true);
      return;
    }
    if (this.phase === 'victory') {
      this.resetLevelState();
    }
    this.phase = 'playing';
    this.portalCelebrating = false;
    this.clearAllInputs();
    this.physics.world.resume();

    clayAudio.unlock();
    clayAudio.playUiClick();
    clayAudio.startMusic();

    const cam = this.cameras.main;
    cam.startFollow(this.player, true, 0.1, 0.08, -60, 48);
    this.emitHudSnapshot(true);
  }

  private pauseGame(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.clearAllInputs();
    this.physics.world.pause();
    clayAudio.pauseMusic();
    clayAudio.playUiClick();
    this.emitHudSnapshot(true);
  }

  private resumeGame(): void {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.clearAllInputs();
    this.physics.world.resume();
    clayAudio.resumeMusic();
    clayAudio.playUiClick();
    this.emitHudSnapshot(true);
  }

  private restartLevel(): void {
    this.resetLevelState();
    this.phase = 'playing';
    this.clearAllInputs();
    this.physics.world.resume();
    clayAudio.unlock();
    clayAudio.resumeMusic();
    clayAudio.playUiClick();
    this.cameras.main.startFollow(this.player, true, 0.1, 0.08, -60, 48);
    this.emitHudSnapshot(true);
  }

  private returnToTitle(): void {
    this.resetLevelState();
    this.phase = 'title';
    this.clearAllInputs();
    this.physics.world.resume();
    clayAudio.pauseMusic();
    clayAudio.playUiClick();
    this.cameras.main.stopFollow();
    this.cameras.main.centerOn(this.level.titleCameraFocus.x, this.level.titleCameraFocus.y);
    this.emitHudSnapshot(true);
  }

  private resetLevelState(): void {
    // Reset ONLY temporary run progress; preserve permanent localStorage achievements intact
    this.progress = createInitialProgress();
    this.permanentRecord = normalizeLevelRecord(loadLevelRecords()[this.level.id]);
    this.runSummary = null;
    this.activeDialogue = null;
    this.dialogueLineIndex = 0;
    this.toastMessage = null;
    this.toastTimer = 0;
    this.portalCelebrating = false;
    this.ridingPlatform = null;
    this.platformClock = 0;
    this.launchedByMushroom = false;
    this.celebrateAnimTimer = 0;
    this.surprisedAnimTimer = 0;
    this.bonusStarCollectedRun = false;
    this.lastWholeSecond = -1;

    // Reset player
    this.player.setPosition(this.level.playerSpawn.x, this.level.playerSpawn.y);
    this.player.setVelocity(0, 0);
    this.player.setScale(1.12, 1.12);
    this.player.setAlpha(1);
    this.player.setAngle(0);
    this.player.setFlipX(false);
    this.facingRight = true;
    this.player.play('pip-idle');

    // Reset stars
    for (const s of this.starItems) {
      s.collected = false;
      this.tweens.killTweensOf(s.sprite);
      s.sprite.setPosition(s.sprite.x, s.baseY);
      s.sprite.setScale(1);
      s.sprite.setAlpha(1);
      s.sprite.setVisible(true);
      const b = s.sprite.body as Phaser.Physics.Arcade.Body;
      b.enable = true;
      s.sprite.play('clay-star-wobble');
    }

    // Reset secret chests visually for replay (permanent keepsakes stay saved!)
    for (const ch of this.secretChests) {
      ch.opened = false;
      this.tweens.killTweensOf(ch.sprite);
      ch.sprite.setTexture('clay_chest_closed');
      ch.sprite.setScale(1);
    }

    // Reset hidden bonus star for replay (permanent bonusStarFound stays saved!)
    if (this.bonusStarSprite && this.level.bonusStar) {
      this.tweens.killTweensOf(this.bonusStarSprite);
      this.bonusStarSprite.setPosition(this.level.bonusStar.x, this.bonusStarBaseY);
      this.bonusStarSprite.setScale(1);
      this.bonusStarSprite.setAlpha(1);
      this.bonusStarSprite.setVisible(true);
      (this.bonusStarSprite.body as Phaser.Physics.Arcade.Body).enable = true;
      this.bonusStarSprite.play('clay-bonus-star-wobble');
    }

    // Reset roaming critter
    if (this.roamingCritter) {
      const cr = this.roamingCritter;
      cr.sprite.setPosition((cr.def.minX + cr.def.maxX) * 0.5, cr.def.y);
      cr.dir = 1;
      cr.pauseTimer = 0;
      cr.hopTimer = 0;
      cr.chirpCooldown = 0;
    }

    // Reset key
    this.tweens.killTweensOf(this.keySprite);
    this.keySprite.setPosition(this.level.goldenKeyPos.x, this.level.goldenKeyPos.y);
    this.keySprite.setScale(1);
    this.keySprite.setAlpha(1);
    this.keySprite.setVisible(true);
    (this.keySprite.body as Phaser.Physics.Arcade.Body).enable = true;

    // Reset boulder & puzzle
    this.tweens.killTweensOf(this.boulder);
    this.boulder.setPosition(this.level.boulderStart.x, BOULDER_FLOOR_Y);
    this.boulder.setScale(1);
    this.boulder.setDepth(5);
    const bBody = this.boulder.body as Phaser.Physics.Arcade.Body;
    bBody.setAllowGravity(false);
    bBody.setImmovable(true);
    bBody.pushable = false;
    bBody.checkCollision.left = true;
    bBody.checkCollision.right = true;
    bBody.checkCollision.down = true;
    bBody.checkCollision.up = true;
    bBody.setVelocity(0, 0);
    bBody.updateFromGameObject();
    this.boulder.setAngle(0);
    this.pressurePlate.setTexture('pressure_plate_off');
    this.tweens.killTweensOf(this.puzzleBridge);
    this.puzzleBridge.setPosition(this.level.puzzleBridgePos.x, this.level.puzzleBridgePos.startY);
    (this.puzzleBridge.body as Phaser.Physics.Arcade.Body).updateFromGameObject();
    this.tweens.killTweensOf(this.alcoveBlocker);
    this.alcoveBlocker.setPosition(this.level.alcoveGatePos.x, this.level.alcoveGatePos.closedY);
    const abBody = this.alcoveBlocker.body as Phaser.Physics.Arcade.Body;
    abBody.enable = true;
    abBody.updateFromGameObject();
    this.tweens.killTweensOf(this.alcoveExitBlocker);
    this.alcoveExitBlocker.setPosition(
      this.level.alcoveExitGatePos.x,
      this.level.alcoveExitGatePos.closedY
    );
    const aebBody = this.alcoveExitBlocker.body as Phaser.Physics.Arcade.Body;
    aebBody.enable = true;
    aebBody.updateFromGameObject();

    // Reset Ancient Gate
    this.tweens.killTweensOf(this.gateDoor);
    this.gateDoor.setPosition(this.level.ancientGatePos.x, this.level.ancientGatePos.y + 30);
    this.gateDoor.setAlpha(1);
    const gdBody = this.gateDoor.body as Phaser.Physics.Arcade.Body;
    gdBody.enable = true;
    gdBody.updateFromGameObject();
    (this.gateTopBlocker.body as Phaser.Physics.Arcade.StaticBody).enable = true;
    this.updateGateStarSockets();
  }

  private updateGateStarSockets(): void {
    const count = this.progress.collectedStarIds.length;
    this.gateStarLights.forEach((starLight, idx) => {
      starLight.setVisible(idx < count);
    });
  }

  private showToast(message: string): void {
    this.toastMessage = message;
    this.toastTimer = 3.2;
    this.emitHudSnapshot(true);
  }

  private openDialogue(payload: DialoguePayload): void {
    this.activeDialogue = payload;
    this.dialogueLineIndex = 0;
    this.emitHudSnapshot(true);
  }

  private advanceDialogue(): void {
    if (!this.activeDialogue) return;
    const { nextIndex, closed } = advanceDialogueIndex(
      this.dialogueLineIndex,
      this.activeDialogue.lines.length
    );
    if (closed) {
      this.closeDialogue();
      return;
    }
    this.dialogueLineIndex = nextIndex;
    clayAudio.playUiClick();
    this.emitHudSnapshot(true);
  }

  private closeDialogue(): void {
    if (!this.activeDialogue) return;
    this.activeDialogue = null;
    this.dialogueLineIndex = 0;
    clayAudio.playUiClick();
    this.emitHudSnapshot(true);
  }

  public update(_time: number, rawDeltaMs: number): void {
    const dt = Math.min(rawDeltaMs / 1000, 0.05);

    this.updateAtmosphere(dt);
    this.updateDustPool(dt);

    if (this.phase === 'title') {
      this.titleTime += dt;
      const swayX = this.level.titleCameraFocus.x + Math.sin(this.titleTime * 0.42) * 32;
      const swayY = this.level.titleCameraFocus.y + Math.cos(this.titleTime * 0.34) * 9;
      this.cameras.main.centerOn(swayX, swayY);
      this.updateCollectibleFloat(_time);
      return;
    }

    if (this.phase !== 'playing') {
      return;
    }

    this.updateMovingPlatforms(dt);

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastMessage = null;
        this.emitHudSnapshot(true);
      }
    }

    if (this.portalCelebrating) {
      return;
    }

    this.progress = {
      ...this.progress,
      elapsedSeconds: this.progress.elapsedSeconds + dt,
    };

    this.updateCollectibleFloat(_time);
    this.updateBoulderPuzzle();
    this.updateVineCurtainFade();
    this.updatePlayerMovement(dt);
    this.updateReactiveFlowers(dt);
    this.updateRoamingCritter(dt);
    this.updateContactShadows();
    this.checkWaterSplash();
    this.checkPortalEntry();

    const wholeSec = Math.floor(this.progress.elapsedSeconds);
    if (wholeSec !== this.lastWholeSecond) {
      this.lastWholeSecond = wholeSec;
      this.emitHudSnapshot(false);
    } else {
      this.emitHudSnapshot(false);
    }
  }

  private updateAtmosphere(dt: number): void {
    this.stopMotionClock += dt;
    const qt = quantizeStopMotion(this.stopMotionClock, 8);
    const frameIdx = Math.floor(this.stopMotionClock * 4);

    for (const sp of this.swayProps) {
      sp.sprite.angle = steppedWave(this.stopMotionClock, sp.speed, sp.phase, 8) * sp.amplitude;
    }

    const cottage = this.level.cozyCottagePos;
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const puff = this.smokePuffs[i];
      const prog = ((qt * 0.24) + puff.phase) % 1;
      const sx = cottage.chimneyX + Math.sin(prog * Math.PI * 2 + i) * 14 + prog * 18;
      const sy = cottage.chimneyY - prog * 92;
      puff.sprite.setPosition(sx, sy);
      puff.sprite.setScale(0.45 + prog * 0.65);
      puff.sprite.setAlpha(Math.sin(prog * Math.PI) * 0.85);
      puff.sprite.setTexture(`clay_smoke_${(frameIdx + i) % 3}`);
    }

    for (let i = 0; i < this.cozyClouds.length; i++) {
      const c = this.cozyClouds[i];
      const wrappedX = ((c.baseX + qt * c.speed) % (this.level.worldWidth + 220)) - 110;
      const bobY = c.baseY + steppedWave(this.stopMotionClock, 0.9, c.phase, 6) * 4;
      c.sprite.setPosition(wrappedX, bobY);
      c.sprite.setTexture(`clay_cloud_${(Math.floor(this.stopMotionClock * 2.5) + i) % 2}`);
    }

    for (let i = this.floatingHearts.length - 1; i >= 0; i--) {
      const h = this.floatingHearts[i];
      h.life -= dt;
      if (h.life <= 0) {
        h.sprite.destroy();
        this.floatingHearts.splice(i, 1);
      } else {
        const rawProg = 1 - h.life / h.maxLife;
        const stepProg = quantizeStopMotion(rawProg, 8);
        h.sprite.setPosition(
          h.baseX + Math.sin(stepProg * Math.PI * 2) * 6,
          h.baseY - stepProg * 44
        );
        h.sprite.setScale(0.65 + Math.sin(stepProg * Math.PI) * 0.45);
        h.sprite.setAlpha(Math.min(1, (1 - stepProg) * 1.4));
      }
    }

    for (const s of this.spores) {
      s.sprite.x = s.baseX + Math.sin(qt * s.speed + s.phase) * s.driftX;
      s.sprite.y = s.baseY + Math.cos(qt * s.speed * 0.8 + s.phase) * 14;
      s.sprite.setAlpha(0.35 + (Math.sin(qt * 1.8 + s.phase) + 1) * 0.3);
    }
  }

  private spawnClayHeart(x: number, y: number): void {
    const heart = this.add.image(x, y, 'clay_heart').setDepth(12).setScale(0.75);
    this.floatingHearts.push({
      sprite: heart,
      baseX: x,
      baseY: y,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  private updateDustPool(dt: number): void {
    for (const p of this.dustPool) {
      if (p.life > 0) {
        p.life -= dt;
        if (p.life <= 0) {
          p.sprite.setVisible(false);
        } else {
          p.sprite.x += p.vx * dt;
          p.sprite.y += p.vy * dt;
          p.vy += 180 * dt;
          const ratio = p.life / p.maxLife;
          p.sprite.setAlpha(ratio * 0.85);
          p.sprite.setScale(0.5 + (1 - ratio) * 0.55);
        }
      }
    }
  }

  private updateMovingPlatforms(dt: number): void {
    if (!this.activeDialogue && !this.portalCelebrating) {
      this.platformClock += dt;
    }

    for (const mp of this.movingPlatforms) {
      mp.prevX = mp.sprite.x;
      mp.prevY = mp.sprite.y;

      const travelSec = Math.max(2.2, mp.durationMs / 1400);
      const t = computeMovingPlatformProgress(this.platformClock, travelSec, 1.2);
      const nextX = mp.startX + mp.dx * t;
      const nextY = mp.startY + mp.dy * t;
      const deltaY = nextY - mp.prevY;

      mp.sprite.setPosition(nextX, nextY);

      if (this.ridingPlatform === mp) {
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        const mpBody = mp.sprite.body as Phaser.Physics.Arcade.Body;
        const horizontallyOver =
          pBody.right > mpBody.left + 2 && pBody.left < mpBody.right - 2;
        const stillResting =
          pBody.velocity.y >= -10 &&
          Math.abs(pBody.bottom - mpBody.top) <= 26;

        if (horizontallyOver && stillResting) {
          if (deltaY > 0.01) {
            pBody.position.y += deltaY;
            pBody.prev.y += deltaY;
            this.player.y += deltaY;
            pBody.velocity.y = 0;
          }
        } else {
          this.ridingPlatform = null;
        }
      }
    }
  }

  private updateCollectibleFloat(_timeMs: number): void {
    const t = quantizeStopMotion(this.stopMotionClock, 8) * 3.0;
    for (let i = 0; i < this.starItems.length; i++) {
      const s = this.starItems[i];
      if (!s.collected) {
        s.sprite.y = s.baseY + Math.sin(t + i * 1.1) * 7;
      }
    }
    if (this.bonusStarSprite && !this.bonusStarCollectedRun && this.bonusStarSprite.visible) {
      this.bonusStarSprite.y = this.bonusStarBaseY + Math.sin(t * 1.2 + 0.7) * 7.5;
    }
    if (!this.progress.hasKey && this.keySprite.visible) {
      this.keySprite.y = this.level.goldenKeyPos.y + Math.sin(t * 1.15) * 6;
    }
  }

  private updateReactiveFlowers(dt: number): void {
    const px = this.player ? this.player.x : -9999;
    const py = this.player ? this.player.y : -9999;
    const pBody = this.player?.body as Phaser.Physics.Arcade.Body | undefined;
    const moving = pBody ? Math.abs(pBody.velocity.x) > 18 || Math.abs(pBody.velocity.y) > 25 : false;

    for (const fl of this.reactiveFlowers) {
      if (fl.rustleCooldown > 0) fl.rustleCooldown = Math.max(0, fl.rustleCooldown - dt);
      const ambient = steppedWave(this.stopMotionClock, fl.speed, fl.phase, 8) * 4.2;
      const dist = Phaser.Math.Distance.Between(px, py + 24, fl.baseX, fl.baseY - 12);

      let targetBend = 0;
      if (this.phase === 'playing' && dist < 54) {
        const pushDir = px <= fl.baseX ? 1 : -1;
        targetBend = pushDir * (14 + (54 - dist) * 0.22);
        if (moving && fl.rustleCooldown <= 0) {
          fl.rustleCooldown = 0.75;
          clayAudio.playFlowerRustle();
          this.spawnSparkleBurst(fl.baseX, fl.baseY - 22, 2);
        }
      }
      fl.bendAngle += (targetBend - fl.bendAngle) * Math.min(1, dt * 11);
      fl.sprite.angle = ambient + fl.bendAngle;
    }
  }

  private updateRoamingCritter(dt: number): void {
    const cr = this.roamingCritter;
    if (!cr) return;

    if (cr.chirpCooldown > 0) cr.chirpCooldown = Math.max(0, cr.chirpCooldown - dt);
    if (cr.hopTimer > 0) cr.hopTimer = Math.max(0, cr.hopTimer - dt);

    const px = this.player ? this.player.x : -9999;
    const py = this.player ? this.player.y : -9999;
    const dist = Phaser.Math.Distance.Between(px, py + 12, cr.sprite.x, cr.sprite.y - 16);

    if (this.phase === 'playing' && dist < 80 && cr.chirpCooldown <= 0) {
      cr.chirpCooldown = 2.6;
      cr.hopTimer = 0.36;
      clayAudio.playCritterChirp(cr.def.species);
      this.spawnClayHeart(cr.sprite.x, cr.sprite.y - 44);
      this.spawnSparkleBurst(cr.sprite.x, cr.sprite.y - 20, 3);
    }

    if (cr.pauseTimer > 0) {
      cr.pauseTimer -= dt;
    } else {
      const nextX = cr.sprite.x + cr.dir * cr.def.speed * dt;
      if (nextX >= cr.def.maxX) {
        cr.sprite.x = cr.def.maxX;
        cr.dir = -1;
        cr.pauseTimer = 0.85;
      } else if (nextX <= cr.def.minX) {
        cr.sprite.x = cr.def.minX;
        cr.dir = 1;
        cr.pauseTimer = 0.85;
      } else {
        cr.sprite.x = nextX;
      }
    }

    cr.sprite.setFlipX(cr.dir < 0);
    const hopOffset = cr.hopTimer > 0 ? Math.sin((cr.hopTimer / 0.36) * Math.PI) * 18 : 0;
    const flutterOffset =
      cr.def.species === 'moth' ? steppedWave(this.stopMotionClock, 3.2, 0.5, 8) * 14 : 0;
    cr.sprite.y = cr.def.y - hopOffset + flutterOffset;
    cr.shadow.x = cr.sprite.x;
  }

  private updateContactShadows(): void {
    if (this.playerShadow && this.player) {
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      const onGround = body.blocked.down || body.touching.down || this.ridingPlatform !== null;
      this.playerShadow.x = this.player.x;
      this.playerShadow.y = this.player.y + 46;
      const heightFade = onGround ? 1 : 0.45;
      this.playerShadow.setAlpha(0.54 * heightFade);
      this.playerShadow.setScale(0.84 * heightFade, 0.78 * heightFade);
    }
    if (this.boulderShadow && this.boulder) {
      this.boulderShadow.x = this.boulder.x;
      this.boulderShadow.y = this.boulder.y + 28;
    }
  }

  private spawnSparkleBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const sp = this.add
        .image(x + (Math.random() - 0.5) * 22, y + (Math.random() - 0.5) * 14, 'clay_sparkle')
        .setDepth(11)
        .setScale(0.45 + Math.random() * 0.45);
      this.tweens.add({
        targets: sp,
        x: sp.x + (Math.random() - 0.5) * 44,
        y: sp.y - 24 - Math.random() * 28,
        alpha: 0,
        scale: 0.15,
        duration: 540 + Math.random() * 220,
        ease: 'Sine.easeOut',
        onComplete: () => sp.destroy(),
      });
    }
  }

  private updateBoulderPuzzle(): void {
    const bBody = this.boulder.body as Phaser.Physics.Arcade.Body;

    if (!this.progress.puzzleSolved) {
      // Keep the boulder firmly grounded on the cavern floor so jumping on top can never push it down
      bBody.setVelocityY(0);
      const groundedY = clampBoulderY(this.boulder.y, BOULDER_FLOOR_Y);
      if (this.boulder.y !== BOULDER_FLOOR_Y || groundedY !== this.boulder.y) {
        this.boulder.y = BOULDER_FLOOR_Y;
        bBody.y = BOULDER_FLOOR_Y - 30;
      }

      if (!this.activeDialogue) {
        const left = Boolean(this.keys?.left.isDown || this.keys?.a.isDown || this.touchInput.left);
        const right = Boolean(this.keys?.right.isDown || this.keys?.d.isDown || this.touchInput.right);
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        const playerAlongside =
          pBody.bottom > bBody.top + 14 && Math.abs(this.player.y - this.boulder.y) < 46;

        if (playerAlongside && right && !left) {
          const dx = this.boulder.x - this.player.x;
          if (dx > 16 && dx < 62) {
            bBody.setVelocityX(135);
            if (Math.random() < 0.24) {
              this.spawnDustBurst(this.boulder.x - 10, this.boulder.y + 26, 1);
            }
          }
        } else if (playerAlongside && left && !right) {
          const dx = this.player.x - this.boulder.x;
          if (dx > 16 && dx < 62) {
            bBody.setVelocityX(-135);
            if (Math.random() < 0.24) {
              this.spawnDustBurst(this.boulder.x + 10, this.boulder.y + 26, 1);
            }
          }
        }
      }

      const clampedX = clampBoulderX(
        this.boulder.x,
        this.level.boulderClamp.minX,
        this.level.boulderClamp.maxX
      );
      if (clampedX !== this.boulder.x) {
        this.boulder.x = clampedX;
        bBody.setVelocityX(0);
      }
    }

    this.boulder.angle += bBody.velocity.x * 0.045;

    if (this.progress.puzzleSolved) return;

    const plate = this.level.pressurePlatePos;
    if (isBoulderActivatingPlate(this.boulder.x, this.boulder.y, plate.x, plate.y)) {
      this.progress = markPuzzleSolved(this.progress);
      this.pressurePlate.setTexture('pressure_plate_on');
      bBody.setVelocity(0, 0);
      bBody.setAllowGravity(false);
      bBody.setImmovable(true);
      bBody.checkCollision.left = false;
      bBody.checkCollision.right = false;
      bBody.checkCollision.down = false;
      this.boulder.setDepth(2);
      this.tweens.add({
        targets: this.boulder,
        x: plate.x,
        y: plate.y - 24,
        scale: 0.94,
        duration: 260,
        ease: 'Sine.easeOut',
        onUpdate: () => {
          bBody.updateFromGameObject();
        },
      });

      clayAudio.playPuzzleSolved();
      this.cameras.main.shake(220, 0.004);
      this.spawnDustBurst(plate.x, plate.y, 12, 0xc3ade6);
      this.spawnDustBurst(this.level.puzzleBridgePos.x, this.level.puzzleBridgePos.raisedY, 10);
      this.showToast('Rune awakened! A stone bridge rose and the secret cave alcove opened!');

      this.tweens.add({
        targets: this.puzzleBridge,
        y: this.level.puzzleBridgePos.raisedY,
        duration: 820,
        ease: 'Back.easeOut',
        onUpdate: () => {
          (this.puzzleBridge.body as Phaser.Physics.Arcade.Body).updateFromGameObject();
        },
      });

      const abBody = this.alcoveBlocker.body as Phaser.Physics.Arcade.Body;
      this.tweens.add({
        targets: this.alcoveBlocker,
        y: this.level.alcoveGatePos.openY,
        duration: 780,
        ease: 'Sine.easeInOut',
        onUpdate: () => {
          abBody.updateFromGameObject();
        },
        onComplete: () => {
          abBody.enable = false;
        },
      });

      const aebBody = this.alcoveExitBlocker.body as Phaser.Physics.Arcade.Body;
      this.tweens.add({
        targets: this.alcoveExitBlocker,
        y: this.level.alcoveExitGatePos.openY,
        duration: 780,
        ease: 'Sine.easeInOut',
        onUpdate: () => {
          aebBody.updateFromGameObject();
        },
        onComplete: () => {
          aebBody.enable = false;
        },
      });

      this.emitHudSnapshot(true);
    }
  }

  private updateVineCurtainFade(): void {
    const vc = this.level.vineCurtainPos;
    const insideNook =
      this.player.x > vc.x - 56 &&
      this.player.x < vc.x + 110 &&
      this.player.y > 570;
    const targetAlpha = insideNook ? 0.24 : 0.94;
    this.vineCurtain.alpha += (targetAlpha - this.vineCurtain.alpha) * 0.14;
  }

  private updatePlayerMovement(dt: number): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (this.activeDialogue) {
      body.setVelocityX(0);
      this.player.anims.play('pip-idle', true);
      return;
    }

    const left = Boolean(this.keys?.left.isDown || this.keys?.a.isDown || this.touchInput.left);
    const right = Boolean(this.keys?.right.isDown || this.keys?.d.isDown || this.touchInput.right);
    const jumpHeld = Boolean(
      this.keys?.space.isDown || this.keys?.w.isDown || this.keys?.up.isDown || this.touchInput.jump
    );
    const jumpJustPressed = jumpHeld && !this.prevJumpHeld;
    const jumpJustReleased = !jumpHeld && this.prevJumpHeld;
    this.prevJumpHeld = jumpHeld;

    if (jumpJustPressed) {
      this.jumpBufferTimer = 0.13;
    }

    const onGround = body.blocked.down || body.touching.down || this.ridingPlatform !== null;

    if (onGround && !this.wasOnGround && body.velocity.y >= -10) {
      this.launchedByMushroom = false;
      this.landingAnimTimer = 0.14;
      clayAudio.playLand();
      this.spawnDustBurst(this.player.x, this.player.y + 43, 5);
    }
    if (onGround) {
      this.launchedByMushroom = false;
    }
    this.wasOnGround = onGround;

    const targetSpeed = 258;
    const accel = onGround ? 1550 : 1080;
    const decel = onGround ? 1750 : 620;

    if (left && !right) {
      const nextVx = Math.max(-targetSpeed, body.velocity.x - accel * dt);
      body.setVelocityX(nextVx);
      this.facingRight = false;
      this.player.setFlipX(true);
    } else if (right && !left) {
      const nextVx = Math.min(targetSpeed, body.velocity.x + accel * dt);
      body.setVelocityX(nextVx);
      this.facingRight = true;
      this.player.setFlipX(false);
    } else {
      if (Math.abs(body.velocity.x) <= decel * dt) {
        body.setVelocityX(0);
      } else {
        body.setVelocityX(body.velocity.x - Math.sign(body.velocity.x) * decel * dt);
      }
    }

    const jumpEval = evaluateJumpExecution({
      onGround,
      coyoteTimer: this.coyoteTimer,
      jumpBufferTimer: this.jumpBufferTimer,
      dt,
    });
    this.coyoteTimer = jumpEval.nextCoyoteTimer;
    this.jumpBufferTimer = jumpEval.nextJumpBufferTimer;

    if (jumpEval.shouldJump) {
      this.ridingPlatform = null;
      this.launchedByMushroom = false;
      body.setVelocityY(-615);
      clayAudio.playJump(false);
      this.spawnDustBurst(this.player.x, this.player.y + 42, 4);
    }

    if (jumpJustReleased && !this.launchedByMushroom && body.velocity.y < -220) {
      body.setVelocityY(body.velocity.y * 0.58);
    }

    if (this.landingAnimTimer > 0) this.landingAnimTimer -= dt;
    if (this.interactAnimTimer > 0) this.interactAnimTimer -= dt;
    if (this.celebrateAnimTimer > 0) this.celebrateAnimTimer -= dt;
    if (this.surprisedAnimTimer > 0) this.surprisedAnimTimer -= dt;

    const absVx = Math.abs(body.velocity.x);
    if (this.surprisedAnimTimer > 0) {
      this.player.anims.play('pip-surprised', true);
    } else if (this.interactAnimTimer > 0) {
      this.player.anims.play('pip-interact', true);
    } else if (this.celebrateAnimTimer > 0 && onGround && absVx < 95) {
      this.player.anims.play('pip-celebrate', true);
    } else if (!onGround) {
      if (body.velocity.y < -30) {
        this.player.anims.play('pip-jump', true);
      } else {
        this.player.anims.play('pip-fall', true);
      }
    } else if (this.landingAnimTimer > 0 && absVx < 60) {
      this.player.anims.play('pip-land', true);
    } else if (absVx > 175) {
      this.player.anims.play('pip-run', true);
      this.tickFootstep(dt, 0.25);
    } else if (absVx > 20) {
      this.player.anims.play('pip-walk', true);
      this.tickFootstep(dt, 0.34);
    } else {
      this.player.anims.play('pip-idle', true);
      this.footstepTimer = 0.08;
    }
  }

  private tickFootstep(dt: number, interval: number): void {
    this.footstepTimer -= dt;
    if (this.footstepTimer <= 0) {
      this.footstepTimer = interval;
      const [woodMin, woodMax] = this.level.footstepSurfaceRanges.wood;
      const [stoneMin, stoneMax] = this.level.footstepSurfaceRanges.stone;
      const surface =
        this.player.x > woodMin && this.player.x < woodMax
          ? 'wood'
          : this.player.x > stoneMin && this.player.x < stoneMax
            ? 'stone'
            : 'grass';
      clayAudio.playFootstep(surface);
      this.spawnDustBurst(this.player.x - (this.facingRight ? 6 : -6), this.player.y + 38, 1);
    }
  }

  private checkWaterSplash(): void {
    const px = this.player.x;
    const py = this.player.y + 28;
    for (const rect of this.waterRects) {
      if (rect.contains(px, py)) {
        clayAudio.playSplash();
        clayAudio.playSurprised();
        this.surprisedAnimTimer = 0.48;
        this.spawnDustBurst(px, py - 10, 10, 0x9cd2c8);
        let nearest = this.level.safeRespawnPoints[0];
        let bestDist = Infinity;
        for (const sp of this.level.safeRespawnPoints) {
          const d = Math.abs(sp.x - px);
          if (d < bestDist) {
            bestDist = d;
            nearest = sp;
          }
        }
        this.player.setPosition(nearest.x, nearest.y);
        this.player.setVelocity(0, -180);
        this.showToast('Splash! Hopped back onto dry mossy ground.');
        break;
      }
    }
  }

  private findNearbyInteractable(): {
    prompt: string;
    action: () => void;
  } | null {
    const px = this.player.x;
    const py = this.player.y;

    // 1. Friendly NPC Bramble
    if (
      Phaser.Math.Distance.Between(px, py, this.level.npcPos.x, this.level.npcPos.y - 36) < 108
    ) {
      return {
        prompt: `Press E to talk to ${this.level.npcName}`,
        action: () => {
          const firstTime = !this.progress.metNpc;
          this.progress = markNpcMet(this.progress);
          const payload = firstTime
            ? this.level.npcInitialDialogue
            : this.level.npcProgressDialogue(
                this.progress.collectedStarIds.length,
                this.progress.hasKey
              );
          clayAudio.playPuppetVocal('happy');
          this.spawnClayHeart(this.level.npcPos.x, this.level.npcPos.y - 92);
          this.openDialogue(payload);
        },
      };
    }

    // 1b. Chapter Companion NPC (optional side quest & folklore)
    if (this.level.companionNpc) {
      const comp = this.level.companionNpc;
      if (Phaser.Math.Distance.Between(px, py, comp.x, comp.y - 36) < 108) {
        return {
          prompt: `Press E to talk to ${comp.name}`,
          action: () => this.interactWithCompanionNpc(),
        };
      }
    }

    // 1c. Secret Sculpted Clay Treasure Chests
    for (const ch of this.secretChests) {
      if (!ch.opened && Phaser.Math.Distance.Between(px, py, ch.def.x, ch.def.y - 24) < 88) {
        return {
          prompt: 'Press E to open Secret Clay Chest',
          action: () => this.openSecretChestInteractive(ch),
        };
      }
    }

    // 2. Ancient Gate
    const gatePos = this.level.ancientGatePos;
    if (
      !this.progress.gateUnlocked &&
      Phaser.Math.Distance.Between(px, py, gatePos.x, gatePos.y + 50) < 120
    ) {
      return {
        prompt: 'Press E to inspect the Ancient Gate',
        action: () => this.tryUnlockAncientGate(),
      };
    }

    // 3. Exit Portal
    const portalPos = this.level.exitPortalPos;
    if (
      canEnterPortal(this.progress) &&
      Phaser.Math.Distance.Between(px, py, portalPos.x, portalPos.y + 20) < 96
    ) {
      return {
        prompt: 'Press E to enter the Magical Portal',
        action: () => this.triggerPortalVictory(),
      };
    }

    // 4. Signboards
    for (const s of this.signSprites) {
      if (Phaser.Math.Distance.Between(px, py, s.x, s.y - 34) < 82) {
        return {
          prompt: `Press E to read ${s.dialogue.speaker}`,
          action: () => {
            clayAudio.playPuppetVocal('curious');
            this.openDialogue(s.dialogue);
          },
        };
      }
    }

    // 5. Cozy Clay Campfire & Terracotta Kettle
    const camp = this.level.cozyCampfirePos;
    if (Phaser.Math.Distance.Between(px, py, camp.x, camp.y - 24) < 76) {
      return {
        prompt: 'Press E to warm up by the kettle',
        action: () => {
          clayAudio.playCozyChime();
          clayAudio.playPuppetVocal('happy');
          this.spawnClayHeart(camp.x + 12, camp.y - 62);
          this.spawnDustBurst(camp.x, camp.y - 34, 8, 0xffd670);
          this.showToast('Warm clay kettle tea! Feels super cozy.');
        },
      };
    }

    return null;
  }

  private openSecretChestInteractive(ch: SecretChestRuntime): void {
    if (ch.opened) return;
    ch.opened = true;
    const { next, opened } = openSecretChest(this.progress, ch.def.id, ch.def.keepsakeId);
    if (!opened) return;
    this.progress = next;

    // Immediately save permanent keepsake without duplication
    const existing = loadLevelRecords();
    const merged = recordPermanentDiscovery(existing, this.level.id, {
      keepsakeId: ch.def.keepsakeId,
    });
    if (merged.isNewKeepsake) {
      persistLevelRecords(merged.next);
    }
    this.permanentRecord = normalizeLevelRecord(merged.next[this.level.id]);

    // Stop-motion 2-step lid flip animation
    ch.sprite.setTexture('clay_chest_opening');
    this.time.delayedCall(150, () => {
      if (ch.sprite && ch.sprite.active) {
        ch.sprite.setTexture('clay_chest_open');
      }
    });

    clayAudio.playChestOpen();
    this.celebrateAnimTimer = 0.72;
    this.spawnDustBurst(ch.def.x, ch.def.y - 28, 14, 0xf6cf62);
    this.spawnSparkleBurst(ch.def.x, ch.def.y - 36, 7);
    this.spawnClayHeart(ch.def.x, ch.def.y - 52);

    const comp = this.level.companionNpc;
    const questReadyHint =
      comp &&
      this.progress.sideQuestStatus === 'active' &&
      this.progress.runKeepsakeIds.length >= comp.requiredKeepsakeCount
        ? ` Bring word back to ${comp.name}!`
        : '';

    this.showToast(
      merged.isNewKeepsake
        ? `Found Secret Keepsake: ${ch.def.keepsakeName}!${questReadyHint}`
        : `Opened ${ch.def.keepsakeName} (already in collection)!${questReadyHint}`
    );
    this.emitHudSnapshot(true);
  }

  private interactWithCompanionNpc(): void {
    const comp = this.level.companionNpc;
    if (!comp) return;

    this.progress = markCompanionNpcMet(this.progress);
    const hasEnoughKeepsakes = this.progress.runKeepsakeIds.length >= comp.requiredKeepsakeCount;

    if (this.progress.sideQuestStatus === 'completed') {
      clayAudio.playPuppetVocal('happy', comp.voicePitch);
      this.spawnClayHeart(comp.x, comp.y - 88);
      this.openDialogue(comp.postCompleteDialogue);
      return;
    }

    if (hasEnoughKeepsakes) {
      this.progress = advanceSideQuestStatus(this.progress, 'completed').next;
      const existing = loadLevelRecords();
      const merged = recordPermanentDiscovery(existing, this.level.id, { sideQuestDone: true });
      if (merged.isNewSideQuest) {
        persistLevelRecords(merged.next);
      }
      this.permanentRecord = normalizeLevelRecord(merged.next[this.level.id]);

      clayAudio.playSideQuestComplete();
      clayAudio.playPuppetVocal('happy', comp.voicePitch);
      this.celebrateAnimTimer = 0.8;
      this.spawnClayHeart(comp.x, comp.y - 92);
      this.spawnSparkleBurst(comp.x, comp.y - 54, 9);
      this.showToast(`Side Quest Complete: ${comp.sideQuestTitle}!`);
      this.openDialogue(comp.completeDialogue);
      return;
    }

    if (this.progress.sideQuestStatus === 'unstarted') {
      this.progress = advanceSideQuestStatus(this.progress, 'active').next;
      clayAudio.playPuppetVocal('curious', comp.voicePitch);
      this.spawnClayHeart(comp.x, comp.y - 88);
      this.showToast(`Side Quest Started: ${comp.sideQuestTitle}`);
      this.openDialogue(comp.introDialogue);
      return;
    }

    clayAudio.playPuppetVocal('curious', comp.voicePitch);
    this.spawnClayHeart(comp.x, comp.y - 88);
    this.openDialogue(
      comp.activeDialogue(this.progress.runKeepsakeIds.length, comp.requiredKeepsakeCount)
    );
  }

  private handleInteractPress(): void {
    const nearby = this.findNearbyInteractable();
    if (!nearby) return;
    this.interactAnimTimer = 0.28;
    nearby.action();
  }

  private tryUnlockAncientGate(): void {
    const result = attemptUnlockGate(this.progress);
    if (!result.unlocked) {
      clayAudio.playGateLocked();
      clayAudio.playSurprised();
      this.surprisedAnimTimer = 0.45;
      this.cameras.main.shake(120, 0.0025);
      this.openDialogue({
        speaker: 'Ancient Clay Gate',
        role: 'Sealed Threshold',
        portrait: 'gate',
        lines: [
          result.message,
          `Explore ${this.level.name} to gather every glowing star and the hidden Golden Key.`,
        ],
      });
      return;
    }

    const gatePos = this.level.ancientGatePos;
    this.progress = result.next;
    clayAudio.playGateUnlock();
    this.cameras.main.shake(420, 0.006);
    this.spawnDustBurst(gatePos.x, gatePos.y + 85, 22, 0xf3cc66);
    this.showToast('The Ancient Gate awakens and opens!');

    (this.gateTopBlocker.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    const gdBody = this.gateDoor.body as Phaser.Physics.Arcade.Body;
    gdBody.enable = false;
    this.tweens.add({
      targets: this.gateDoor,
      y: gatePos.y - 115,
      alpha: 0,
      duration: 950,
      ease: 'Sine.easeInOut',
    });
    this.emitHudSnapshot(true);
  }

  private checkPortalEntry(): void {
    if (!canEnterPortal(this.progress) || this.portalCelebrating) return;
    const portalPos = this.level.exitPortalPos;
    const dist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      portalPos.x,
      portalPos.y + 24
    );
    if (dist < 56) {
      this.triggerPortalVictory();
    }
  }

  private triggerPortalVictory(): void {
    if (this.portalCelebrating) return;
    this.portalCelebrating = true;
    this.clearAllInputs();
    this.progress = { ...this.progress, portalReached: true };

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setAllowGravity(false);

    const portalPos = this.level.exitPortalPos;
    clayAudio.pauseMusic();
    clayAudio.playVictoryFanfare();
    this.spawnDustBurst(portalPos.x, portalPos.y, 20, 0xf6d468);
    this.spawnSparkleBurst(this.player.x, this.player.y - 26, 10);
    this.spawnClayHeart(this.player.x, this.player.y - 52);

    // Stage 1: Joyful in-world Pip stop-motion victory celebration dance!
    this.player.anims.play('pip-celebrate', true);
    this.tweens.add({
      targets: this.player,
      y: this.player.y - 28,
      duration: 240,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeOut',
      onYoyo: () => {
        this.spawnSparkleBurst(this.player.x, this.player.y - 18, 6);
        this.spawnClayHeart(this.player.x + (Math.random() - 0.5) * 28, this.player.y - 46);
      },
      onComplete: () => {
        // Stage 2: Swirl Pip joyfully into the lavender clay portal
        this.spawnDustBurst(portalPos.x, portalPos.y, 26, 0xd8c3f6);
        this.tweens.add({
          targets: this.player,
          x: portalPos.x,
          y: portalPos.y - 4,
          angle: 360,
          scale: 0.15,
          alpha: 0,
          duration: 740,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            body.setAllowGravity(true);
            const existingRecords = loadLevelRecords();
            const prevBest = existingRecords[this.level.id]?.bestTimeSeconds ?? null;
            const nextLevel =
              this.levelIndex + 1 < LEVELS.length ? LEVELS[this.levelIndex + 1] : null;

            const updatedRecords = saveLevelClearRecord(
              existingRecords,
              this.level.id,
              this.progress.collectedStarIds.length,
              this.progress.elapsedSeconds,
              {
                discoveredKeepsakeIds: this.progress.runKeepsakeIds,
                bonusStarFound: this.progress.bonusStarCollected,
                sideQuestDone: this.progress.sideQuestStatus === 'completed',
              }
            );
            persistLevelRecords(updatedRecords);
            this.permanentRecord = normalizeLevelRecord(updatedRecords[this.level.id]);

            const summary = buildRunSummary(this.progress, prevBest, {
              levelIndex: this.levelIndex,
              levelId: this.level.id,
              levelName: this.level.name,
              chapterLabel: this.level.chapterLabel,
              hasNextLevel: Boolean(nextLevel),
              nextLevelName: nextLevel?.name ?? null,
              victoryBlurb: this.level.victoryBlurb,
              totalKeepsakes: this.level.secretChests?.length ?? 0,
              permanentRecord: this.permanentRecord,
              sideQuestTitle: this.level.companionNpc?.sideQuestTitle ?? null,
            });
            this.runSummary = summary;

            this.phase = 'victory';
            this.emitHudSnapshot(true);
          },
        });
      },
    });
  }

  private emitHudSnapshot(force: boolean): void {
    const cavernZoneName = this.level.zones[2]?.name ?? 'the cavern';
    const obj = getObjectiveStatus(this.progress, cavernZoneName);
    const nearby =
      this.phase === 'playing' && !this.activeDialogue ? this.findNearbyInteractable() : null;
    const zoneName = getLevelZoneName(
      this.level,
      this.player ? this.player.x : this.level.playerSpawn.x
    );
    const elapsedSec = Math.floor(this.progress.elapsedSeconds);
    const totalKeepsakes = this.level.secretChests?.length ?? 0;
    const permKeepsakes = this.permanentRecord.discoveredKeepsakeIds.length;
    const permBonusStar = this.permanentRecord.bonusStarFound || this.progress.bonusStarCollected;
    const camRatioRaw = this.cameras?.main
      ? Math.max(0, Math.min(1, this.cameras.main.scrollX / Math.max(1, this.level.worldWidth - this.scale.width)))
      : 0;
    const cameraParallaxRatio = Math.round(camRatioRaw * 16) / 16;

    const hash = `${this.phase}|${this.levelIndex}|${this.progress.collectedStarIds.length}|${this.progress.hasKey}|${this.progress.metNpc}|${this.progress.puzzleSolved}|${this.progress.gateUnlocked}|${this.progress.runKeepsakeIds.length}|${permKeepsakes}|${this.progress.bonusStarCollected}|${permBonusStar}|${this.progress.sideQuestStatus}|${cameraParallaxRatio}|${nearby?.prompt ?? ''}|${this.activeDialogue?.speaker ?? ''}|${this.dialogueLineIndex}|${elapsedSec}|${zoneName}|${this.toastMessage ?? ''}`;
    if (!force && hash === this.lastHudHash) return;
    this.lastHudHash = hash;

    const snapshot: HudSnapshot = {
      phase: this.phase,
      levelIndex: this.levelIndex,
      levelId: this.level.id,
      levelName: this.level.name,
      chapterLabel: this.level.chapterLabel,
      totalLevels: LEVELS.length,
      starsCollected: this.progress.collectedStarIds.length,
      totalStars: this.progress.totalStars,
      hasKey: this.progress.hasKey,
      metNpc: this.progress.metNpc,
      puzzleSolved: this.progress.puzzleSolved,
      gateUnlocked: this.progress.gateUnlocked,
      keepsakesCollected: this.progress.runKeepsakeIds.length,
      totalKeepsakes,
      permanentKeepsakesCount: permKeepsakes,
      bonusStarCollected: this.progress.bonusStarCollected,
      permanentBonusStarFound: permBonusStar,
      sideQuestStatus: this.progress.sideQuestStatus,
      sideQuestTitle: this.level.companionNpc?.sideQuestTitle ?? null,
      cameraParallaxRatio,
      objectiveText: obj.text,
      objectiveStep: obj.step,
      totalObjectiveSteps: obj.totalSteps,
      nearbyPrompt: nearby ? nearby.prompt : null,
      dialogue: this.activeDialogue,
      dialogueLineIndex: this.dialogueLineIndex,
      elapsedSeconds: elapsedSec,
      zoneName,
      runSummary: this.runSummary,
      toastMessage: this.toastMessage,
    };

    this.bridge.emitHud(snapshot);
  }
}

const GROUND_TOP_Y_FALLBACK = 724;
