import { ChapterAudioTheme } from './audio';
import { DialoguePayload, SpeakerPortraitKind } from './gameState';

export const WORLD_HEIGHT = 900;
export const GROUND_TOP_Y = 726;

export const DIORAMA_SKY_ASSET = '/src/assets/images/clay_set_whispering_hollow_1797053398961.jpg';
export const DIORAMA_FOREST_ASSET = '/src/assets/images/clay_set_whispering_hollow_1797053398961.jpg';
export const DIORAMA_TERRACE_ASSET = '/src/assets/images/clay_world_toadstool_terrace_1797053482913.jpg';
export const DIORAMA_STARLIGHT_ASSET = '/src/assets/images/clay_world_starlight_hollow_1797053482898.jpg';

export interface PlatformDef {
  x: number;
  y: number;
  texture: 'ground_tile' | 'platform_grass' | 'platform_wood_bridge' | 'platform_stone' | 'cave_rock';
  scaleX?: number;
  scaleY?: number;
  oneWay?: boolean;
  id?: string;
}

export interface MovingPlatformDef {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  durationMs: number;
}

export interface StarDef {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface SignboardDef {
  id: string;
  x: number;
  y: number;
  dialogue: DialoguePayload;
}

export interface BouncyMushroomDef {
  id: string;
  x: number;
  y: number;
  boostVelocity: number;
}

export interface SceneryPropDef {
  x: number;
  y: number;
  texture:
    | 'tree_pine'
    | 'tree_oak'
    | 'mushroom_deco'
    | 'rock_clay'
    | 'flower_lavender'
    | 'flower_gold'
    | 'lantern_post';
  scale?: number;
  depth?: number;
  flipX?: boolean;
}

export interface CozyCloudDef {
  x: number;
  y: number;
  scale: number;
  speed: number;
  phase: number;
}

export interface ZoneThreshold {
  maxX: number;
  name: string;
}

export interface WaterZoneDef {
  x: number;
  y: number;
  count: number;
}

export interface WaterSplashRectDef {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SecretChestDef {
  id: string;
  x: number;
  y: number;
  keepsakeId: string;
  keepsakeName: string;
  hintText: string;
}

export interface BonusStarDef {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface CompanionNpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  animKey: string;
  textureKey: string;
  portrait: SpeakerPortraitKind;
  voicePitch: number;
  sideQuestTitle: string;
  requiredKeepsakeCount: number;
  introDialogue: DialoguePayload;
  activeDialogue: (foundCount: number, requiredCount: number) => DialoguePayload;
  completeDialogue: DialoguePayload;
  postCompleteDialogue: DialoguePayload;
}

export interface RoamingCritterDef {
  id: string;
  species: 'hedgehog' | 'frog' | 'moth';
  minX: number;
  maxX: number;
  y: number;
  speed: number;
  animKey: string;
  textureKey: string;
}

export interface LevelConfig {
  id: string;
  index: number;
  audioTheme: ChapterAudioTheme;
  chapterLabel: string;
  name: string;
  subtitle: string;
  themeIcon: 'cottage' | 'mushroom' | 'moon';
  themeAccent: string;
  backdropAsset: string;
  skyFilter: string;
  fallbackSkyClass: string;
  hillsFarTint: number;
  hillsNearTint: number;
  worldWidth: number;
  titleCameraFocus: { x: number; y: number };
  playerSpawn: { x: number; y: number };
  zones: ZoneThreshold[];
  creekBed: { x: number; y: number; width: number; height: number };
  cavernBackdrop: {
    outerX: number;
    outerY: number;
    outerW: number;
    outerH: number;
    innerX: number;
    innerY: number;
    innerW: number;
    innerH: number;
    alcoveX: number;
    alcoveY: number;
    alcoveW: number;
    alcoveH: number;
    outerColor: number;
    innerColor: number;
    alcoveColor: number;
  };
  groundSegments: PlatformDef[];
  staticPlatforms: PlatformDef[];
  movingPlatforms: MovingPlatformDef[];
  bouncyMushrooms: BouncyMushroomDef[];
  stars: StarDef[];
  goldenKeyPos: { x: number; y: number };
  boulderStart: { x: number; y: number };
  boulderClamp: { minX: number; maxX: number };
  pressurePlatePos: { x: number; y: number };
  puzzleBridgePos: { x: number; startY: number; raisedY: number };
  alcoveGatePos: { x: number; closedY: number; openY: number };
  alcoveExitGatePos: { x: number; closedY: number; openY: number };
  vineCurtainPos: { x: number; y: number };
  npcPos: { x: number; y: number };
  npcName: string;
  npcRole: string;
  npcInitialDialogue: DialoguePayload;
  npcProgressDialogue: (stars: number, hasKey: boolean) => DialoguePayload;
  ancientGatePos: { x: number; y: number };
  exitPortalPos: { x: number; y: number };
  creekWaterZones: WaterZoneDef[];
  waterSplashRects: WaterSplashRectDef[];
  safeRespawnPoints: { x: number; y: number }[];
  footstepSurfaceRanges: {
    wood: [number, number];
    stone: [number, number];
  };
  signboards: SignboardDef[];
  sceneryProps: SceneryPropDef[];
  cozyCottagePos: { x: number; y: number; chimneyX: number; chimneyY: number };
  cozyCampfirePos: { x: number; y: number };
  cozyRobins: { x: number; y: number; flipX: boolean }[];
  cozyFences: { x: number; y: number }[];
  cozyBunting: { x: number; y: number; angle: number }[];
  cozyClouds: CozyCloudDef[];
  secretChests?: SecretChestDef[];
  bonusStar?: BonusStarDef;
  companionNpc?: CompanionNpcDef;
  roamingCritter?: RoamingCritterDef;
  victoryBlurb: string;
}

function makeGroundStrip(startX: number, count: number): PlatformDef[] {
  const tiles: PlatformDef[] = [];
  for (let i = 0; i < count; i++) {
    tiles.push({ x: startX + i * 160, y: 816, texture: 'ground_tile' });
  }
  return tiles;
}

// ============================================================================
// LEVEL 1 — WHISPERING HOLLOW (Warm Golden Afternoon Diorama)
// ============================================================================
const LEVEL_1: LevelConfig = {
  id: 'whispering-hollow',
  index: 0,
  audioTheme: 'hollow',
  chapterLabel: 'Chapter 1',
  name: 'Whispering Hollow',
  subtitle: 'Sunlit Meadow & Mossy Cavern',
  themeIcon: 'cottage',
  themeAccent: '#3d7240',
  backdropAsset: DIORAMA_SKY_ASSET,
  skyFilter: 'none',
  fallbackSkyClass: 'from-[#e4d9be] to-[#cbb994]',
  hillsFarTint: 0xffffff,
  hillsNearTint: 0xffffff,
  worldWidth: 3680,
  titleCameraFocus: { x: 345, y: 562 },
  playerSpawn: { x: 222, y: 662 },
  zones: [
    { maxX: 820, name: 'Sunlit Meadow' },
    { maxX: 1560, name: 'Toadstool Creek' },
    { maxX: 2460, name: 'Mossy Cavern' },
    { maxX: 2920, name: 'Canopy Steps' },
    { maxX: Infinity, name: 'Ancient Gate Sanctuary' },
  ],
  creekBed: { x: 780, y: 734, width: 720, height: 170 },
  cavernBackdrop: {
    outerX: 1646,
    outerY: 488,
    outerW: 742,
    outerH: 270,
    innerX: 1668,
    innerY: 514,
    innerW: 698,
    innerH: 240,
    alcoveX: 2204,
    alcoveY: 560,
    alcoveW: 174,
    alcoveH: 190,
    outerColor: 0x4a3528,
    innerColor: 0x32231b,
    alcoveColor: 0x241913,
  },
  groundSegments: [
    ...makeGroundStrip(80, 5),
    { x: 1138, y: 816, texture: 'ground_tile', scaleX: 1.08 },
    ...makeGroundStrip(1540, 14),
  ],
  staticPlatforms: [
    { x: 318, y: 556, texture: 'platform_grass', scaleX: 0.78, oneWay: true },
    { x: 465, y: 652, texture: 'platform_grass', scaleX: 1.1, oneWay: true },
    { x: 926, y: 743, texture: 'platform_wood_bridge', scaleX: 1.38, oneWay: true },
    { x: 1342, y: 743, texture: 'platform_wood_bridge', scaleX: 1.24, oneWay: true },
    { x: 1006, y: 618, texture: 'platform_grass', scaleX: 0.85, oneWay: true },
    { x: 1515, y: 516, texture: 'platform_grass', scaleX: 1.1, oneWay: true },
    { x: 1790, y: 500, texture: 'cave_rock', scaleX: 1.35, scaleY: 0.52, oneWay: true },
    { x: 1965, y: 484, texture: 'platform_grass', scaleX: 1.18, oneWay: true },
    { x: 2150, y: 556, texture: 'platform_grass', scaleX: 0.96, oneWay: true },
    { x: 2295, y: 556, texture: 'cave_rock', scaleX: 1.4, scaleY: 0.45, oneWay: true },
    { x: 2305, y: 464, texture: 'platform_grass', scaleX: 1.1, oneWay: true },
    { x: 2575, y: 632, texture: 'platform_grass', scaleX: 0.9, oneWay: true },
    { x: 2775, y: 526, texture: 'platform_grass', scaleX: 1.18, oneWay: true },
    { x: 2948, y: 454, texture: 'platform_grass', scaleX: 0.8, oneWay: true },
  ],
  movingPlatforms: [
    { id: 'mover-creek', x: 1175, y: 564, dx: 210, dy: 0, durationMs: 3600 },
    { id: 'mover-cliff', x: 2462, y: 682, dx: 0, dy: -196, durationMs: 3400 },
  ],
  bouncyMushrooms: [
    { id: 'shroom-creek', x: 1164, y: 726, boostVelocity: -765 },
    { id: 'shroom-canopy', x: 2662, y: 726, boostVelocity: -775 },
  ],
  stars: [
    { id: 'star-meadow', x: 465, y: 586, label: 'Meadow Star' },
    { id: 'star-creek', x: 1515, y: 452, label: 'Canopy Star' },
    { id: 'star-cavern', x: 1965, y: 418, label: 'Cavern Crown Star' },
    { id: 'star-cliff', x: 2305, y: 398, label: 'High Cliff Star' },
    { id: 'star-canopy', x: 2775, y: 460, label: 'Treetop Star' },
  ],
  goldenKeyPos: { x: 2305, y: 672 },
  boulderStart: { x: 1705, y: 684 },
  boulderClamp: { minX: 1655, maxX: 1935 },
  pressurePlatePos: { x: 1920, y: 724 },
  puzzleBridgePos: { x: 2055, startY: 752, raisedY: 644 },
  alcoveGatePos: { x: 2205, closedY: 656, openY: 792 },
  alcoveExitGatePos: { x: 2378, closedY: 654, openY: 792 },
  vineCurtainPos: { x: 2265, y: 650 },
  npcPos: { x: 695, y: 726 },
  npcName: 'Bramble',
  npcRole: 'Keeper of Whispering Hollow',
  npcInitialDialogue: {
    speaker: 'Bramble',
    role: 'Keeper of Whispering Hollow',
    portrait: 'bramble',
    lines: [
      'Oh, hullo little Pip! Lovely afternoon for a stroll through the clay woods, isn’t it?',
      'The Ancient Gate at the far eastern edge fell asleep last autumn. To wake it, gather all 5 Forest Stars scattered across the hills and treetops.',
      'You will also need the Golden Key — I hid it behind the hanging moss vines inside the Mossy Cavern. Roll the clay boulder onto the rune pad to reveal it!',
    ],
  },
  npcProgressDialogue: (stars: number, hasKey: boolean): DialoguePayload => {
    if (stars >= 5 && hasKey) {
      return {
        speaker: 'Bramble',
        role: 'Keeper of Whispering Hollow',
        portrait: 'bramble',
        lines: [
          'Splendid work, Pip! You found every single Forest Star and the Golden Key!',
          'Hurry east to the Ancient Gate, press E to unlock it, and step through the lavender portal!',
        ],
      };
    }
    const missingStars = Math.max(0, 5 - stars);
    return {
      speaker: 'Bramble',
      role: 'Keeper of Whispering Hollow',
      portrait: 'bramble',
      lines: [
        `Keep exploring, little friend! You have gathered ${stars} of 5 Forest Stars${hasKey ? ' and already hold the Golden Key' : ''}.`,
        !hasKey
          ? 'Remember: push the mossy boulder onto the cavern pressure pad to open the secret vine nook holding the Golden Key.'
          : `Just ${missingStars} more ${missingStars === 1 ? 'star' : 'stars'} tucked up in the canopy or cliff ledges!`,
      ],
    };
  },
  ancientGatePos: { x: 3100, y: 608 },
  exitPortalPos: { x: 3440, y: 628 },
  creekWaterZones: [
    { x: 786, y: 774, count: 2 },
    { x: 1200, y: 774, count: 2 },
  ],
  waterSplashRects: [
    { x: 804, y: 756, width: 244, height: 140 },
    { x: 1228, y: 756, width: 228, height: 140 },
  ],
  safeRespawnPoints: [
    { x: 755, y: 665 },
    { x: 1138, y: 665 },
    { x: 1525, y: 665 },
  ],
  footstepSurfaceRanges: {
    wood: [850, 1460],
    stone: [1660, 2400],
  },
  signboards: [
    {
      id: 'sign-meadow',
      x: 312,
      y: 726,
      dialogue: {
        speaker: 'Carved Trail Sign',
        role: 'Sunlit Meadow',
        portrait: 'sign',
        lines: [
          'Welcome to Whispering Hollow! Move with A / D or Arrow keys and leap with Spacebar.',
          'Collect all 5 glowing Forest Stars and find the hidden Golden Key to awaken the Ancient Gate.',
        ],
      },
    },
    {
      id: 'sign-creek',
      x: 1086,
      y: 726,
      dialogue: {
        speaker: 'Mossy Creek Marker',
        role: 'Toadstool Creek',
        portrait: 'sign',
        lines: [
          'Springy terracotta toadstools launch tiny adventurers high into the canopy!',
          'Ride the drifting vine-stone slab above the creek to reach a hidden star.',
        ],
      },
    },
    {
      id: 'sign-cavern',
      x: 1598,
      y: 726,
      dialogue: {
        speaker: 'Cavern Rune Tablet',
        role: 'Mossy Cavern',
        portrait: 'sign',
        lines: [
          'Roll the sculpted clay boulder onto the terracotta pressure pad ahead.',
          'When the lavender rune awakens, both the upper stepping stone and the hidden vine nook will open!',
        ],
      },
    },
    {
      id: 'sign-gate',
      x: 2955,
      y: 726,
      dialogue: {
        speaker: 'Ancient Gate Inscription',
        role: 'Sanctuary Threshold',
        portrait: 'sign',
        lines: [
          'Five Forest Stars illuminate the stone brow; one Golden Key turns the ancient seal.',
          'Stand before the gate and press E once your satchel holds them all.',
        ],
      },
    },
  ],
  sceneryProps: [
    { x: 68, y: 732, texture: 'tree_oak', scale: 1.08, depth: -3 },
    { x: 244, y: 732, texture: 'lantern_post', scale: 0.96, depth: -1 },
    { x: 112, y: 731, texture: 'mushroom_deco', scale: 0.9, depth: -1 },
    { x: 268, y: 733, texture: 'flower_lavender', scale: 0.9, depth: 2 },
    { x: 292, y: 733, texture: 'flower_gold', scale: 0.85, depth: 2 },
    { x: 372, y: 732, texture: 'tree_pine', scale: 0.94, depth: -3 },
    { x: 422, y: 732, texture: 'rock_clay', scale: 0.9, depth: -1 },
    { x: 545, y: 732, texture: 'tree_pine', scale: 1.08, depth: -3 },
    { x: 582, y: 733, texture: 'flower_lavender', scale: 0.88, depth: 2 },
    { x: 760, y: 732, texture: 'mushroom_deco', scale: 0.95, depth: -1 },
    { x: 745, y: 732, texture: 'lantern_post', scale: 0.95, depth: -1, flipX: true },
    { x: 788, y: 732, texture: 'tree_oak', scale: 0.95, depth: -3 },
    { x: 786, y: 736, texture: 'rock_clay', scale: 0.85, depth: 2 },
    { x: 1058, y: 736, texture: 'rock_clay', scale: 0.78, depth: 2 },
    { x: 1468, y: 736, texture: 'rock_clay', scale: 0.86, depth: 2 },
    { x: 1068, y: 731, texture: 'flower_gold', scale: 0.85, depth: 2 },
    { x: 1575, y: 730, texture: 'tree_pine', scale: 0.96, depth: -3 },
    { x: 1538, y: 731, texture: 'flower_lavender', scale: 0.88, depth: 2 },
    { x: 1645, y: 730, texture: 'rock_clay', scale: 1.15, depth: -2 },
    { x: 1660, y: 730, texture: 'lantern_post', scale: 0.95, depth: -1 },
    { x: 1845, y: 730, texture: 'mushroom_deco', scale: 0.88, depth: -2 },
    { x: 1995, y: 730, texture: 'rock_clay', scale: 0.85, depth: -2 },
    { x: 2350, y: 730, texture: 'mushroom_deco', scale: 0.92, depth: -1 },
    { x: 2515, y: 730, texture: 'tree_oak', scale: 1.02, depth: -3 },
    { x: 2610, y: 731, texture: 'flower_gold', scale: 0.92, depth: 2 },
    { x: 2745, y: 730, texture: 'tree_pine', scale: 1.12, depth: -3 },
    { x: 2845, y: 730, texture: 'rock_clay', scale: 0.95, depth: -1 },
    { x: 2895, y: 731, texture: 'flower_lavender', scale: 0.95, depth: 2 },
    { x: 3005, y: 730, texture: 'lantern_post', scale: 1.0, depth: -1 },
    { x: 3220, y: 730, texture: 'tree_pine', scale: 1.05, depth: -3 },
    { x: 3270, y: 731, texture: 'flower_lavender', scale: 1.0, depth: 2 },
    { x: 3325, y: 730, texture: 'mushroom_deco', scale: 1.05, depth: -1 },
    { x: 3365, y: 731, texture: 'flower_gold', scale: 0.95, depth: 2 },
    { x: 3530, y: 730, texture: 'lantern_post', scale: 1.0, depth: -1, flipX: true },
    { x: 3585, y: 730, texture: 'tree_oak', scale: 1.12, depth: -3 },
  ],
  cozyCottagePos: { x: 158, y: 736, chimneyX: 216, chimneyY: 560 },
  cozyCampfirePos: { x: 618, y: 735 },
  cozyRobins: [
    { x: 266, y: 690, flipX: false },
    { x: 1086, y: 676, flipX: true },
    { x: 2955, y: 676, flipX: true },
  ],
  cozyFences: [
    { x: 274, y: 734 },
    { x: 512, y: 734 },
    { x: 2545, y: 734 },
    { x: 3240, y: 734 },
  ],
  cozyBunting: [
    { x: 296, y: 616, angle: 2 },
    { x: 662, y: 610, angle: 2 },
    { x: 3340, y: 606, angle: -3 },
  ],
  cozyClouds: [
    { x: 260, y: 315, scale: 0.96, speed: 6.5, phase: 0.2 },
    { x: 840, y: 272, scale: 0.82, speed: 5.2, phase: 1.4 },
    { x: 1480, y: 298, scale: 1.04, speed: 7.0, phase: 2.3 },
    { x: 2180, y: 268, scale: 0.88, speed: 5.8, phase: 3.1 },
    { x: 2860, y: 294, scale: 0.98, speed: 6.4, phase: 4.5 },
    { x: 3420, y: 278, scale: 0.9, speed: 5.5, phase: 5.2 },
  ],
  secretChests: [
    {
      id: 'chest-hollow-teacup',
      x: 318,
      y: 544,
      keepsakeId: 'hollow-acorn-teacup',
      keepsakeName: 'Glazed Acorn Teacup',
      hintText: 'Tucked on a high grassy shelf left of the Meadow Star.',
    },
    {
      id: 'chest-hollow-compass',
      x: 2948,
      y: 442,
      keepsakeId: 'hollow-moss-compass',
      keepsakeName: 'Mossy Pocket Compass',
      hintText: 'Perched on the secret treetop perch east of Canopy Steps.',
    },
  ],
  bonusStar: {
    id: 'bonus-star-hollow',
    x: 1742,
    y: 432,
    label: 'Whispering Secret Star',
  },
  companionNpc: {
    id: 'npc-milly',
    name: 'Milly',
    role: 'Moss Potter of Sunlit Meadow',
    x: 520,
    y: 726,
    animKey: 'npc-milly-idle',
    textureKey: 'npc_milly_0',
    portrait: 'milly',
    voicePitch: 1.24,
    sideQuestTitle: "Milly's Lost Keepsake",
    requiredKeepsakeCount: 1,
    introDialogue: {
      speaker: 'Milly',
      role: 'Moss Potter of Sunlit Meadow',
      portrait: 'milly',
      lines: [
        'Ooh, hello Pip! I just pulled two glazed clay keepsakes out of my kiln, and the meadow breeze blew their little treasure chests right up onto the high shelves!',
        'If you spy a secret clay chest up above the Meadow Star ledge or out beyond the Treetop Star, pop it open with E and bring me word!',
        'Oh — and rumor has it a shimmering lavender Bonus Star hides atop the Mossy Cavern roof if you leap back west from the crown ledge!',
      ],
    },
    activeDialogue: (foundCount: number, requiredCount: number): DialoguePayload => ({
      speaker: 'Milly',
      role: 'Moss Potter of Sunlit Meadow',
      portrait: 'milly',
      lines: [
        `Have you spotted one of my secret clay chests yet, Pip? (${foundCount}/${requiredCount} needed for my sketchbook!)`,
        'Try hopping left from the Meadow Star platform right behind us — my favorite Glazed Acorn Teacup chest landed right up there!',
      ],
    }),
    completeDialogue: {
      speaker: 'Milly',
      role: 'Moss Potter of Sunlit Meadow',
      portrait: 'milly',
      lines: [
        'My stars, you found one of my clay keepsakes! Look at that warm studio glaze — not a single smudge on it!',
        'Thank you so much, little Pip! Keep it in your collection with my warmest blessings, and see if you can find the second chest too!',
      ],
    },
    postCompleteDialogue: {
      speaker: 'Milly',
      role: 'Moss Potter of Sunlit Meadow',
      portrait: 'milly',
      lines: [
        'Nothing makes a potter happier than seeing her clay keepsakes safe in a kind adventurer’s satchel!',
        'Listen closely to the meadow birds and rustling daisies — Whispering Hollow is cheering you on!',
      ],
    },
  },
  roamingCritter: {
    id: 'critter-hollow-hedgehog',
    species: 'hedgehog',
    minX: 342,
    maxX: 486,
    y: 726,
    speed: 34,
    animKey: 'critter-hedgehog-walk',
    textureKey: 'critter_hedgehog_0',
  },
  victoryBlurb:
    'Pip unlocked the Ancient Gate and stepped safely through the lavender clay portal! Whispering Hollow glows brightly once again.',
};

// ============================================================================
// LEVEL 2 — TOADSTOOL TERRACE (Warm Peach-Apricot Sunset Woodland)
// ============================================================================
const LEVEL_2: LevelConfig = {
  id: 'toadstool-terrace',
  index: 1,
  audioTheme: 'terrace',
  chapterLabel: 'Chapter 2',
  name: 'Toadstool Terrace',
  subtitle: 'Bouncy Brook & Lantern Ridge',
  themeIcon: 'mushroom',
  themeAccent: '#c8583b',
  backdropAsset: DIORAMA_TERRACE_ASSET,
  skyFilter: 'none',
  fallbackSkyClass: 'from-[#e7c5a1] to-[#c9966f]',
  hillsFarTint: 0xf4dac8,
  hillsNearTint: 0xeed8ca,
  worldWidth: 3840,
  titleCameraFocus: { x: 360, y: 560 },
  playerSpawn: { x: 210, y: 662 },
  zones: [
    { maxX: 840, name: 'Lantern Brook' },
    { maxX: 1780, name: 'Hopping Springs' },
    { maxX: 2680, name: 'Pebble Grotto' },
    { maxX: 3180, name: 'Treetop Crossing' },
    { maxX: Infinity, name: 'Sunset Gate Glade' },
  ],
  creekBed: { x: 780, y: 734, width: 990, height: 170 },
  cavernBackdrop: {
    outerX: 1860,
    outerY: 486,
    outerW: 760,
    outerH: 270,
    innerX: 1882,
    innerY: 512,
    innerW: 716,
    innerH: 242,
    alcoveX: 2430,
    alcoveY: 560,
    alcoveW: 180,
    alcoveH: 190,
    outerColor: 0x573a2c,
    innerColor: 0x3b261e,
    alcoveColor: 0x2b1b15,
  },
  groundSegments: [
    ...makeGroundStrip(80, 5), // 0..800
    { x: 1080, y: 816, texture: 'ground_tile', scaleX: 1.1 }, // 992..1168
    { x: 1460, y: 816, texture: 'ground_tile', scaleX: 1.1 }, // 1372..1548
    ...makeGroundStrip(1820, 13), // 1740..3820
  ],
  staticPlatforms: [
    // Zone 1 double-step terrace to Star #1 + off-path chest shelf
    { x: 372, y: 644, texture: 'platform_grass', scaleX: 0.92, oneWay: true },
    { x: 530, y: 556, texture: 'platform_grass', scaleX: 1.05, oneWay: true },
    { x: 370, y: 472, texture: 'platform_grass', scaleX: 0.78, oneWay: true },

    // Zone 2 three cozy wooden creek bridges (flush with y=730 ground)
    { x: 896, y: 743, texture: 'platform_wood_bridge', scaleX: 1.2, oneWay: true },
    { x: 1270, y: 743, texture: 'platform_wood_bridge', scaleX: 1.22, oneWay: true },
    { x: 1644, y: 743, texture: 'platform_wood_bridge', scaleX: 1.2, oneWay: true },

    // Zone 2 canopy ledges above Hopping Springs for Star #2
    { x: 1030, y: 564, texture: 'platform_grass', scaleX: 0.9, oneWay: true },
    { x: 1490, y: 504, texture: 'platform_grass', scaleX: 1.12, oneWay: true },

    // Zone 3 Pebble Grotto upper ledges (Star #3 & Star #4)
    { x: 1995, y: 500, texture: 'cave_rock', scaleX: 1.35, scaleY: 0.52, oneWay: true },
    { x: 2175, y: 480, texture: 'platform_grass', scaleX: 1.15, oneWay: true },
    { x: 2370, y: 552, texture: 'platform_grass', scaleX: 0.96, oneWay: true },
    { x: 2520, y: 556, texture: 'cave_rock', scaleX: 1.42, scaleY: 0.45, oneWay: true },
    { x: 2530, y: 464, texture: 'platform_grass', scaleX: 1.12, oneWay: true },

    // Zone 4 Treetop Crossing steps for Star #5 + off-path keepsake perch
    { x: 2770, y: 628, texture: 'platform_grass', scaleX: 0.88, oneWay: true },
    { x: 2945, y: 540, texture: 'platform_grass', scaleX: 1.02, oneWay: true },
    { x: 2770, y: 466, texture: 'platform_grass', scaleX: 0.8, oneWay: true },
    { x: 3120, y: 486, texture: 'platform_grass', scaleX: 1.12, oneWay: true },
  ],
  movingPlatforms: [
    { id: 'l2-mover-springs', x: 1185, y: 520, dx: 185, dy: 0, durationMs: 3300 },
    { id: 'l2-mover-grotto', x: 2690, y: 682, dx: 0, dy: -206, durationMs: 3200 },
  ],
  bouncyMushrooms: [
    { id: 'l2-shroom-1', x: 1080, y: 726, boostVelocity: -775 },
    { id: 'l2-shroom-2', x: 1460, y: 726, boostVelocity: -780 },
    { id: 'l2-shroom-3', x: 2835, y: 726, boostVelocity: -780 },
  ],
  stars: [
    { id: 'l2-star-brook', x: 530, y: 492, label: 'Lantern Star' },
    { id: 'l2-star-springs', x: 1490, y: 438, label: 'Springs Star' },
    { id: 'l2-star-grotto', x: 2175, y: 414, label: 'Grotto Star' },
    { id: 'l2-star-lookout', x: 2530, y: 398, label: 'Sunset Ridge Star' },
    { id: 'l2-star-treetop', x: 3120, y: 420, label: 'Apricot Canopy Star' },
  ],
  goldenKeyPos: { x: 2525, y: 672 },
  boulderStart: { x: 1925, y: 684 },
  boulderClamp: { minX: 1872, maxX: 2165 },
  pressurePlatePos: { x: 2150, y: 724 },
  puzzleBridgePos: { x: 2290, startY: 752, raisedY: 638 },
  alcoveGatePos: { x: 2432, closedY: 656, openY: 792 },
  alcoveExitGatePos: { x: 2608, closedY: 654, openY: 792 },
  vineCurtainPos: { x: 2488, y: 650 },
  npcPos: { x: 698, y: 726 },
  npcName: 'Bramble',
  npcRole: 'Lantern Keeper of Toadstool Terrace',
  npcInitialDialogue: {
    speaker: 'Bramble',
    role: 'Lantern Keeper of Toadstool Terrace',
    portrait: 'bramble',
    lines: [
      'Welcome to Toadstool Terrace, Pip! The sunset sky makes the clay mushrooms extra bouncy today.',
      'Hop across Hopping Springs to snag the canopy stars, then pop into Pebble Grotto to roll the clay boulder onto the glowing rune.',
      'Bring all 5 Sunset Stars and the Golden Key to the gate in Sunset Gate Glade — tea is already warming!',
    ],
  },
  npcProgressDialogue: (stars: number, hasKey: boolean): DialoguePayload => {
    if (stars >= 5 && hasKey) {
      return {
        speaker: 'Bramble',
        role: 'Lantern Keeper of Toadstool Terrace',
        portrait: 'bramble',
        lines: [
          'Hooray, Pip! Every Sunset Star and the Golden Key are tucked safely in your satchel!',
          'Dash east to the Sunset Gate, press E, and whirl onward toward Starlight Hollow!',
        ],
      };
    }
    const missingStars = Math.max(0, 5 - stars);
    return {
      speaker: 'Bramble',
      role: 'Lantern Keeper of Toadstool Terrace',
      portrait: 'bramble',
      lines: [
        `You are doing wonderfully! ${stars} of 5 stars collected${hasKey ? ', plus the Golden Key!' : '.'}`,
        !hasKey
          ? 'Don’t forget the hidden Golden Key tucked behind the vines inside Pebble Grotto!'
          : `Only ${missingStars} more ${missingStars === 1 ? 'star' : 'stars'} sparkling up on the mushroom treetops!`,
      ],
    };
  },
  ancientGatePos: { x: 3320, y: 608 },
  exitPortalPos: { x: 3630, y: 628 },
  creekWaterZones: [
    { x: 786, y: 774, count: 2 },
    { x: 1152, y: 774, count: 2 },
    { x: 1524, y: 774, count: 2 },
  ],
  waterSplashRects: [
    { x: 804, y: 756, width: 184, height: 140 },
    { x: 1172, y: 756, width: 196, height: 140 },
    { x: 1552, y: 756, width: 184, height: 140 },
  ],
  safeRespawnPoints: [
    { x: 756, y: 665 },
    { x: 1080, y: 665 },
    { x: 1460, y: 665 },
    { x: 1795, y: 665 },
  ],
  footstepSurfaceRanges: {
    wood: [805, 1735],
    stone: [1870, 2610],
  },
  signboards: [
    {
      id: 'l2-sign-start',
      x: 300,
      y: 726,
      dialogue: {
        speaker: 'Terrace Welcome Post',
        role: 'Lantern Brook',
        portrait: 'sign',
        lines: [
          'Toadstool Terrace: double-hop the mossy terraces ahead for your first sunset star!',
          'Each toadstool across the brook launches you straight into the treetops.',
        ],
      },
    },
    {
      id: 'l2-sign-springs',
      x: 1024,
      y: 726,
      dialogue: {
        speaker: 'Toadstool Bounce Tip',
        role: 'Hopping Springs',
        portrait: 'sign',
        lines: [
          'Bounce off the red clay toadstools to hop up to the drifting vine platform!',
          'Or spring directly from the second island toadstool to nab the Springs Star.',
        ],
      },
    },
    {
      id: 'l2-sign-grotto',
      x: 1810,
      y: 726,
      dialogue: {
        speaker: 'Grotto Rune Stone',
        role: 'Pebble Grotto',
        portrait: 'sign',
        lines: [
          'Push the mossy pebble boulder onto the lavender rune pad to wake the rising bridge and unlock the vine nook!',
        ],
      },
    },
    {
      id: 'l2-sign-gate',
      x: 3190,
      y: 726,
      dialogue: {
        speaker: 'Sunset Gate Marker',
        role: 'Sunset Gate Glade',
        portrait: 'sign',
        lines: [
          'All 5 Sunset Stars and the Golden Key open the path to Starlight Hollow.',
        ],
      },
    },
  ],
  sceneryProps: [
    { x: 72, y: 732, texture: 'tree_oak', scale: 1.06, depth: -3 },
    { x: 250, y: 732, texture: 'lantern_post', scale: 0.98, depth: -1 },
    { x: 274, y: 733, texture: 'flower_gold', scale: 0.92, depth: 2 },
    { x: 430, y: 732, texture: 'mushroom_deco', scale: 1.08, depth: -1 },
    { x: 486, y: 732, texture: 'tree_pine', scale: 1.02, depth: -3 },
    { x: 562, y: 733, texture: 'flower_lavender', scale: 0.94, depth: 2 },
    { x: 750, y: 732, texture: 'lantern_post', scale: 0.96, depth: -1, flipX: true },
    { x: 786, y: 736, texture: 'rock_clay', scale: 0.82, depth: 2 },
    { x: 1014, y: 732, texture: 'flower_gold', scale: 0.88, depth: 2 },
    { x: 1138, y: 732, texture: 'mushroom_deco', scale: 0.9, depth: -1 },
    { x: 1396, y: 732, texture: 'flower_lavender', scale: 0.9, depth: 2 },
    { x: 1518, y: 732, texture: 'lantern_post', scale: 0.92, depth: -1 },
    { x: 1762, y: 736, texture: 'rock_clay', scale: 0.88, depth: 2 },
    { x: 1858, y: 730, texture: 'lantern_post', scale: 0.96, depth: -1 },
    { x: 2055, y: 730, texture: 'mushroom_deco', scale: 0.95, depth: -2 },
    { x: 2230, y: 730, texture: 'rock_clay', scale: 0.85, depth: -2 },
    { x: 2568, y: 730, texture: 'mushroom_deco', scale: 0.94, depth: -1 },
    { x: 2742, y: 730, texture: 'tree_oak', scale: 1.05, depth: -3 },
    { x: 2890, y: 731, texture: 'flower_gold', scale: 0.96, depth: 2 },
    { x: 2995, y: 730, texture: 'tree_pine', scale: 1.12, depth: -3 },
    { x: 3065, y: 731, texture: 'flower_lavender', scale: 0.95, depth: 2 },
    { x: 3238, y: 730, texture: 'lantern_post', scale: 1.0, depth: -1 },
    { x: 3440, y: 730, texture: 'tree_pine', scale: 1.06, depth: -3 },
    { x: 3495, y: 731, texture: 'flower_gold', scale: 1.0, depth: 2 },
    { x: 3548, y: 730, texture: 'mushroom_deco', scale: 1.1, depth: -1 },
    { x: 3718, y: 730, texture: 'lantern_post', scale: 1.0, depth: -1, flipX: true },
    { x: 3768, y: 730, texture: 'tree_oak', scale: 1.1, depth: -3 },
  ],
  cozyCottagePos: { x: 148, y: 736, chimneyX: 206, chimneyY: 560 },
  cozyCampfirePos: { x: 616, y: 735 },
  cozyRobins: [
    { x: 264, y: 690, flipX: false },
    { x: 1024, y: 676, flipX: true },
    { x: 3190, y: 676, flipX: true },
  ],
  cozyFences: [
    { x: 262, y: 734 },
    { x: 522, y: 734 },
    { x: 2750, y: 734 },
    { x: 3465, y: 734 },
  ],
  cozyBunting: [
    { x: 282, y: 614, angle: 3 },
    { x: 660, y: 608, angle: -2 },
    { x: 3540, y: 604, angle: -3 },
  ],
  cozyClouds: [
    { x: 240, y: 300, scale: 0.98, speed: 7.2, phase: 0.4 },
    { x: 880, y: 262, scale: 0.86, speed: 5.8, phase: 1.2 },
    { x: 1580, y: 288, scale: 1.05, speed: 7.6, phase: 2.5 },
    { x: 2320, y: 266, scale: 0.9, speed: 6.1, phase: 3.7 },
    { x: 3020, y: 290, scale: 0.96, speed: 6.8, phase: 4.8 },
    { x: 3600, y: 274, scale: 0.92, speed: 5.9, phase: 5.5 },
  ],
  secretChests: [
    {
      id: 'chest-terrace-bell',
      x: 370,
      y: 460,
      keepsakeId: 'terrace-toadstool-bell',
      keepsakeName: 'Spotted Toadstool Bell',
      hintText: 'Tucked on a sunset shelf left of the Lantern Star.',
    },
    {
      id: 'chest-terrace-jar',
      x: 2770,
      y: 454,
      keepsakeId: 'terrace-amber-jar',
      keepsakeName: 'Amber Dewdrop Jar',
      hintText: 'Hidden on an upper perch above Treetop Crossing.',
    },
  ],
  bonusStar: {
    id: 'bonus-star-terrace',
    x: 1945,
    y: 430,
    label: 'Apricot Sunset Star',
  },
  companionNpc: {
    id: 'npc-toadie',
    name: 'Toadie',
    role: 'Mushroom Gardener of Lantern Brook',
    x: 472,
    y: 726,
    animKey: 'npc-toadie-idle',
    textureKey: 'npc_toadie_0',
    portrait: 'toadie',
    voicePitch: 1.12,
    sideQuestTitle: "Toadie's Garden Keepsakes",
    requiredKeepsakeCount: 1,
    introDialogue: {
      speaker: 'Toadie',
      role: 'Mushroom Gardener of Lantern Brook',
      portrait: 'toadie',
      lines: [
        'Bouncy afternoon, Pip! I was tending my spotted toadstools when a playful creek frog startled me and my garden chests bounced right up onto the high branches!',
        'If you climb above the Lantern Star terrace or explore the upper bough at Treetop Crossing, press E on a secret clay chest and tell me my keepsakes are safe!',
        'Psst — I also saw an Apricot Sunset Bonus Star sparkling over the far left roof of Pebble Grotto!',
      ],
    },
    activeDialogue: (foundCount: number, requiredCount: number): DialoguePayload => ({
      speaker: 'Toadie',
      role: 'Mushroom Gardener of Lantern Brook',
      portrait: 'toadie',
      lines: [
        `Any luck spotting one of my garden chests, Pip? (${foundCount}/${requiredCount} needed!)`,
        'Try hopping up to the Lantern Star right above us, then take one nimble leap left to the sunset perch!',
      ],
    }),
    completeDialogue: {
      speaker: 'Toadie',
      role: 'Mushroom Gardener of Lantern Brook',
      portrait: 'toadie',
      lines: [
        'Oh hooray! You found one of my treasured garden keepsakes! Listen to that cheerful clay chime!',
        'Thank you, Pip! Every bouncy toadstool on the terrace has extra spring in its cap for you today!',
      ],
    },
    postCompleteDialogue: {
      speaker: 'Toadie',
      role: 'Mushroom Gardener of Lantern Brook',
      portrait: 'toadie',
      lines: [
        'My garden feels complete again thanks to you, little traveler!',
        'Say hullo to the hopping creek frog for me as you bounce toward Sunset Gate Glade!',
      ],
    },
  },
  roamingCritter: {
    id: 'critter-terrace-frog',
    species: 'frog',
    minX: 332,
    maxX: 446,
    y: 726,
    speed: 38,
    animKey: 'critter-frog-hop',
    textureKey: 'critter_frog_0',
  },
  victoryBlurb:
    'Pip bounced across Toadstool Terrace, solved the Pebble Grotto rune, and glided right into the sunset portal!',
};

// ============================================================================
// LEVEL 3 — STARLIGHT HOLLOW (Dreamy Lavender Twilight Finale)
// ============================================================================
const LEVEL_3: LevelConfig = {
  id: 'starlight-hollow',
  index: 2,
  audioTheme: 'starlight',
  chapterLabel: 'Chapter 3',
  name: 'Starlight Hollow',
  subtitle: 'Lavender Ridge & Moonstone Vault',
  themeIcon: 'moon',
  themeAccent: '#6d5e94',
  backdropAsset: DIORAMA_STARLIGHT_ASSET,
  skyFilter: 'none',
  fallbackSkyClass: 'from-[#4f507a] to-[#7c6a98]',
  hillsFarTint: 0xc2b8dc,
  hillsNearTint: 0xb7bad6,
  worldWidth: 4000,
  titleCameraFocus: { x: 365, y: 558 },
  playerSpawn: { x: 215, y: 662 },
  zones: [
    { maxX: 860, name: 'Firefly Clearing' },
    { maxX: 1860, name: 'Moonbrook Viaduct' },
    { maxX: 2860, name: 'Moonstone Vault' },
    { maxX: 3360, name: 'Starfall Peaks' },
    { maxX: Infinity, name: 'Starlight Sanctuary' },
  ],
  creekBed: { x: 780, y: 734, width: 1080, height: 170 },
  cavernBackdrop: {
    outerX: 2016,
    outerY: 482,
    outerW: 768,
    outerH: 274,
    innerX: 2038,
    innerY: 510,
    innerW: 724,
    innerH: 244,
    alcoveX: 2594,
    alcoveY: 560,
    alcoveW: 182,
    alcoveH: 190,
    outerColor: 0x3f334a,
    innerColor: 0x2b2236,
    alcoveColor: 0x1e1726,
  },
  groundSegments: [
    ...makeGroundStrip(80, 5), // 0..800
    { x: 1120, y: 816, texture: 'ground_tile', scaleX: 1.1 }, // 1032..1208
    { x: 1520, y: 816, texture: 'ground_tile', scaleX: 1.1 }, // 1432..1608
    ...makeGroundStrip(1900, 14), // 1820..4060
  ],
  staticPlatforms: [
    // Zone 1 Firefly Clearing climb to Star #1 + off-path twilight chest shelf
    { x: 395, y: 642, texture: 'platform_grass', scaleX: 0.92, oneWay: true },
    { x: 560, y: 554, texture: 'platform_grass', scaleX: 1.05, oneWay: true },
    { x: 395, y: 468, texture: 'platform_grass', scaleX: 0.78, oneWay: true },

    // Zone 2 Moonbrook Viaduct bridges (flush with y=730)
    { x: 916, y: 743, texture: 'platform_wood_bridge', scaleX: 1.28, oneWay: true },
    { x: 1320, y: 743, texture: 'platform_wood_bridge', scaleX: 1.28, oneWay: true },
    { x: 1714, y: 743, texture: 'platform_wood_bridge', scaleX: 1.24, oneWay: true },

    // Zone 2 Twilight Canopy Platforms (Star #2 & Star #3)
    { x: 960, y: 622, texture: 'platform_grass', scaleX: 0.82, oneWay: true },
    { x: 1320, y: 500, texture: 'platform_grass', scaleX: 1.04, oneWay: true },
    { x: 1750, y: 486, texture: 'platform_grass', scaleX: 1.1, oneWay: true },

    // Zone 3 Moonstone Vault upper ledges (Star #4)
    { x: 2150, y: 500, texture: 'cave_rock', scaleX: 1.35, scaleY: 0.52, oneWay: true },
    { x: 2335, y: 476, texture: 'platform_grass', scaleX: 1.18, oneWay: true },
    { x: 2530, y: 548, texture: 'platform_grass', scaleX: 0.98, oneWay: true },
    { x: 2684, y: 556, texture: 'cave_rock', scaleX: 1.42, scaleY: 0.45, oneWay: true },
    { x: 2700, y: 474, texture: 'platform_grass', scaleX: 1.08, oneWay: true },

    // Zone 4 Starfall Peaks grand climb to Star #5 + off-path stargazing shelf
    { x: 2995, y: 626, texture: 'platform_grass', scaleX: 0.88, oneWay: true },
    { x: 3110, y: 526, texture: 'platform_grass', scaleX: 1.04, oneWay: true },
    { x: 2945, y: 444, texture: 'platform_grass', scaleX: 0.8, oneWay: true },
    { x: 3265, y: 444, texture: 'platform_grass', scaleX: 1.15, oneWay: true },
  ],
  movingPlatforms: [
    { id: 'l3-mover-1', x: 1055, y: 552, dx: 175, dy: 0, durationMs: 3200 },
    { id: 'l3-mover-2', x: 1455, y: 494, dx: 190, dy: 0, durationMs: 3100 },
    { id: 'l3-mover-lift', x: 2856, y: 682, dx: 0, dy: -206, durationMs: 3200 },
  ],
  bouncyMushrooms: [
    { id: 'l3-shroom-1', x: 1120, y: 726, boostVelocity: -775 },
    { id: 'l3-shroom-2', x: 1520, y: 726, boostVelocity: -780 },
    { id: 'l3-shroom-3', x: 3045, y: 726, boostVelocity: -785 },
  ],
  stars: [
    { id: 'l3-star-firefly', x: 560, y: 488, label: 'Firefly Star' },
    { id: 'l3-star-viaduct', x: 1320, y: 434, label: 'Moonbrook Star' },
    { id: 'l3-star-twilight', x: 1750, y: 420, label: 'Twilight Perch Star' },
    { id: 'l3-star-vault', x: 2335, y: 410, label: 'Moonstone Star' },
    { id: 'l3-star-peak', x: 3265, y: 378, label: 'Starfall Crown Star' },
  ],
  goldenKeyPos: { x: 2688, y: 672 },
  boulderStart: { x: 2080, y: 684 },
  boulderClamp: { minX: 2030, maxX: 2330 },
  pressurePlatePos: { x: 2315, y: 724 },
  puzzleBridgePos: { x: 2455, startY: 752, raisedY: 636 },
  alcoveGatePos: { x: 2598, closedY: 656, openY: 792 },
  alcoveExitGatePos: { x: 2772, closedY: 654, openY: 792 },
  vineCurtainPos: { x: 2650, y: 650 },
  npcPos: { x: 706, y: 726 },
  npcName: 'Bramble',
  npcRole: 'Stargazer of Starlight Hollow',
  npcInitialDialogue: {
    speaker: 'Bramble',
    role: 'Stargazer of Starlight Hollow',
    portrait: 'bramble',
    lines: [
      'Ooh, look at the fireflies, Pip! You made it all the way to Starlight Hollow, the highest nook of our miniature woods!',
      'Ride the twin drifting clay rafts over Moonbrook Viaduct and awaken the Moonstone Vault rune to uncover the final Golden Key.',
      'Once all 5 Starlight Stars gleam above the sanctuary gate, our whole clay world will shine forever!',
    ],
  },
  npcProgressDialogue: (stars: number, hasKey: boolean): DialoguePayload => {
    if (stars >= 5 && hasKey) {
      return {
        speaker: 'Bramble',
        role: 'Stargazer of Starlight Hollow',
        portrait: 'bramble',
        lines: [
          'Magnificent, little Pip! All 5 Starlight Stars and the Golden Key are glowing bright!',
          'Unlock the Starlight Sanctuary Gate ahead and celebrate your grand finale!',
        ],
      };
    }
    const missingStars = Math.max(0, 5 - stars);
    return {
      speaker: 'Bramble',
      role: 'Stargazer of Starlight Hollow',
      portrait: 'bramble',
      lines: [
        `You have gathered ${stars} of 5 Starlight Stars${hasKey ? ' and found the Golden Key!' : '.'}`,
        !hasKey
          ? 'Roll the boulder inside the Moonstone Vault onto the rune pad to reveal the hidden Golden Key!'
          : `Just ${missingStars} more ${missingStars === 1 ? 'star' : 'stars'} shimmering up near Moonbrook or Starfall Peaks!`,
      ],
    };
  },
  ancientGatePos: { x: 3490, y: 608 },
  exitPortalPos: { x: 3800, y: 628 },
  creekWaterZones: [
    { x: 786, y: 774, count: 2 },
    { x: 1190, y: 774, count: 2 },
    { x: 1590, y: 774, count: 2 },
  ],
  waterSplashRects: [
    { x: 804, y: 756, width: 224, height: 140 },
    { x: 1212, y: 756, width: 216, height: 140 },
    { x: 1612, y: 756, width: 204, height: 140 },
  ],
  safeRespawnPoints: [
    { x: 758, y: 665 },
    { x: 1120, y: 665 },
    { x: 1520, y: 665 },
    { x: 1878, y: 665 },
  ],
  footstepSurfaceRanges: {
    wood: [805, 1820],
    stone: [2025, 2775],
  },
  signboards: [
    {
      id: 'l3-sign-start',
      x: 306,
      y: 726,
      dialogue: {
        speaker: 'Starlight Trail Marker',
        role: 'Firefly Clearing',
        portrait: 'sign',
        lines: [
          'Welcome to Starlight Hollow — the dreamy lavender finale of CLAYBOUND!',
          'Use both the bouncy mushrooms and twin drifting rafts over Moonbrook Viaduct to gather every star.',
        ],
      },
    },
    {
      id: 'l3-sign-viaduct',
      x: 1068,
      y: 726,
      dialogue: {
        speaker: 'Viaduct Lantern Post',
        role: 'Moonbrook Viaduct',
        portrait: 'sign',
        lines: [
          'Ride the first vine raft to the center perch, then catch the second raft straight to the Twilight Perch Star!',
        ],
      },
    },
    {
      id: 'l3-sign-vault',
      x: 1966,
      y: 726,
      dialogue: {
        speaker: 'Moonstone Rune Tablet',
        role: 'Moonstone Vault',
        portrait: 'sign',
        lines: [
          'Roll the clay boulder onto the Moonstone Rune to raise the stone step and unveil the Golden Key.',
        ],
      },
    },
    {
      id: 'l3-sign-gate',
      x: 3364,
      y: 726,
      dialogue: {
        speaker: 'Sanctuary Crest',
        role: 'Starlight Sanctuary',
        portrait: 'sign',
        lines: [
          'Five Starlight Stars and the Golden Key awaken the final Ancient Gate!',
        ],
      },
    },
  ],
  sceneryProps: [
    { x: 66, y: 732, texture: 'tree_oak', scale: 1.08, depth: -3 },
    { x: 256, y: 732, texture: 'lantern_post', scale: 1.0, depth: -1 },
    { x: 282, y: 733, texture: 'flower_lavender', scale: 1.0, depth: 2 },
    { x: 452, y: 732, texture: 'tree_pine', scale: 1.06, depth: -3 },
    { x: 512, y: 732, texture: 'mushroom_deco', scale: 1.0, depth: -1 },
    { x: 584, y: 733, texture: 'flower_gold', scale: 0.94, depth: 2 },
    { x: 758, y: 732, texture: 'lantern_post', scale: 0.98, depth: -1, flipX: true },
    { x: 786, y: 736, texture: 'rock_clay', scale: 0.85, depth: 2 },
    { x: 1054, y: 732, texture: 'flower_lavender', scale: 0.94, depth: 2 },
    { x: 1178, y: 732, texture: 'lantern_post', scale: 0.95, depth: -1 },
    { x: 1456, y: 732, texture: 'flower_gold', scale: 0.92, depth: 2 },
    { x: 1574, y: 732, texture: 'lantern_post', scale: 0.95, depth: -1, flipX: true },
    { x: 1850, y: 736, texture: 'rock_clay', scale: 0.88, depth: 2 },
    { x: 1922, y: 730, texture: 'tree_pine', scale: 1.04, depth: -3 },
    { x: 2012, y: 730, texture: 'lantern_post', scale: 0.98, depth: -1 },
    { x: 2215, y: 730, texture: 'mushroom_deco', scale: 0.92, depth: -2 },
    { x: 2390, y: 730, texture: 'rock_clay', scale: 0.85, depth: -2 },
    { x: 2736, y: 730, texture: 'mushroom_deco', scale: 0.96, depth: -1 },
    { x: 2912, y: 730, texture: 'tree_oak', scale: 1.06, depth: -3 },
    { x: 2962, y: 731, texture: 'flower_lavender', scale: 1.02, depth: 2 },
    { x: 3148, y: 730, texture: 'tree_pine', scale: 1.14, depth: -3 },
    { x: 3228, y: 731, texture: 'flower_gold', scale: 0.98, depth: 2 },
    { x: 3412, y: 730, texture: 'lantern_post', scale: 1.02, depth: -1 },
    { x: 3615, y: 730, texture: 'tree_pine', scale: 1.08, depth: -3 },
    { x: 3672, y: 731, texture: 'flower_lavender', scale: 1.04, depth: 2 },
    { x: 3726, y: 730, texture: 'mushroom_deco', scale: 1.1, depth: -1 },
    { x: 3890, y: 730, texture: 'lantern_post', scale: 1.02, depth: -1, flipX: true },
    { x: 3936, y: 730, texture: 'tree_oak', scale: 1.14, depth: -3 },
  ],
  cozyCottagePos: { x: 152, y: 736, chimneyX: 210, chimneyY: 560 },
  cozyCampfirePos: { x: 622, y: 735 },
  cozyRobins: [
    { x: 268, y: 690, flipX: false },
    { x: 1068, y: 676, flipX: true },
    { x: 3364, y: 676, flipX: true },
  ],
  cozyFences: [
    { x: 268, y: 734 },
    { x: 526, y: 734 },
    { x: 2925, y: 734 },
    { x: 3640, y: 734 },
  ],
  cozyBunting: [
    { x: 288, y: 614, angle: 2 },
    { x: 668, y: 608, angle: -2 },
    { x: 3710, y: 602, angle: -3 },
  ],
  cozyClouds: [
    { x: 250, y: 292, scale: 0.96, speed: 6.0, phase: 0.5 },
    { x: 920, y: 256, scale: 0.84, speed: 5.4, phase: 1.7 },
    { x: 1640, y: 286, scale: 1.04, speed: 6.6, phase: 2.8 },
    { x: 2420, y: 260, scale: 0.9, speed: 5.7, phase: 3.9 },
    { x: 3140, y: 288, scale: 1.0, speed: 6.3, phase: 4.6 },
    { x: 3760, y: 270, scale: 0.92, speed: 5.5, phase: 5.4 },
  ],
  secretChests: [
    {
      id: 'chest-starlight-locket',
      x: 395,
      y: 456,
      keepsakeId: 'starlight-moon-locket',
      keepsakeName: 'Crescent Moon Locket',
      hintText: 'Resting on a twilight shelf left of the Firefly Star.',
    },
    {
      id: 'chest-starlight-lantern',
      x: 2945,
      y: 432,
      keepsakeId: 'starlight-glass-lantern',
      keepsakeName: 'Starlight Glass Lantern',
      hintText: 'Perched on a high stargazing ledge west of Starfall Peaks.',
    },
  ],
  bonusStar: {
    id: 'bonus-star-starlight',
    x: 2098,
    y: 430,
    label: 'Crescent Secret Star',
  },
  companionNpc: {
    id: 'npc-luma',
    name: 'Luma',
    role: 'Stargazer Owl of Firefly Clearing',
    x: 478,
    y: 726,
    animKey: 'npc-luma-idle',
    textureKey: 'npc_luma_0',
    portrait: 'luma',
    voicePitch: 0.88,
    sideQuestTitle: "Luma's Starlight Keepsakes",
    requiredKeepsakeCount: 1,
    introDialogue: {
      speaker: 'Luma',
      role: 'Stargazer Owl of Firefly Clearing',
      portrait: 'luma',
      lines: [
        'Hoo-hullo, bright Pip! Through my brass clay spyglass I spotted two moonlit keepsake chests glimmering high in the lavender canopy.',
        'One rests just left of the Firefly Star above us, and another gleams atop a secret ledge at Starfall Peaks. Pop one open with E and let me admire it!',
        'And keep a keen eye over the western roof of the Moonstone Vault — a rare Crescent Secret Bonus Star drifts gently there.',
      ],
    },
    activeDialogue: (foundCount: number, requiredCount: number): DialoguePayload => ({
      speaker: 'Luma',
      role: 'Stargazer Owl of Firefly Clearing',
      portrait: 'luma',
      lines: [
        `Have you unlatched a moonlit keepsake chest yet, Pip? (${foundCount}/${requiredCount} for my star chart!)`,
        'Climb up to the Firefly Star ledge right above us and hop one branch left — the Crescent Moon Locket waits there!',
      ],
    }),
    completeDialogue: {
      speaker: 'Luma',
      role: 'Stargazer Owl of Firefly Clearing',
      portrait: 'luma',
      lines: [
        'Hoo, marvelous! Look how softly that twilight glaze catches the lantern light!',
        'You have the keenest eyes in all three clay realms, Pip. May the stars guide you through the final sanctuary portal!',
      ],
    },
    postCompleteDialogue: {
      speaker: 'Luma',
      role: 'Stargazer Owl of Firefly Clearing',
      portrait: 'luma',
      lines: [
        'Even the lantern moths are dancing brighter since you completed my starlight chart!',
        'Take your time enjoying the fireflies and crickets before stepping into the sanctuary.',
      ],
    },
  },
  roamingCritter: {
    id: 'critter-starlight-moth',
    species: 'moth',
    minX: 336,
    maxX: 590,
    y: 650,
    speed: 42,
    animKey: 'critter-moth-fly',
    textureKey: 'critter_moth_0',
  },
  victoryBlurb:
    'Pip completed all of Starlight Hollow! Every glowing star across all three sculpted clay realms now shines in harmony!',
};

export const LEVELS: LevelConfig[] = [LEVEL_1, LEVEL_2, LEVEL_3];

export function getLevelConfig(index: number): LevelConfig {
  const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(index)));
  return LEVELS[safeIdx];
}

export function getLevelZoneName(level: LevelConfig, playerX: number): string {
  for (const z of level.zones) {
    if (playerX < z.maxX) return z.name;
  }
  return level.zones[level.zones.length - 1]?.name ?? level.name;
}

// Legacy compatibility constants for Level 1
export const WORLD_WIDTH = LEVEL_1.worldWidth;
export const PLAYER_SPAWN = LEVEL_1.playerSpawn;
