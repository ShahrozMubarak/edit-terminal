import {
  CharacterManifest,
  CharacterManifestSchema,
  CharacterPalette,
  RigPartSpec,
  withReplacedPartAssets,
} from './characterSchema';

const ALL_EXPRESSIONS = [
  'neutral',
  'happy',
  'angry',
  'sad',
  'surprised',
  'confused',
  'worried',
  'determined',
  'skeptical',
  'laughing',
];

const ALL_MOUTH_SHAPES = ['closed', 'rest', 'aa', 'ee', 'oo', 'fv', 'mbp', 'wide'];

const ALL_ANIMATIONS = [
  'idle',
  'blink',
  'walk',
  'run',
  'sit',
  'stand-up',
  'turn',
  'point',
  'wave',
  'shrug',
  'talk',
  'nod',
  'shake-head',
  'celebrate',
  'surprised',
  'fall',
  'pickup',
  'hold-prop',
  'enter',
  'exit',
];

function buildStandardParts(opts: {
  headShape: string;
  hairShape: string;
  coatShape: string;
  headScale?: number;
  shoulderSpan?: number;
  hipOffsetY?: number;
  legLen?: number;
}): RigPartSpec[] {
  const sx = opts.shoulderSpan ?? 38;
  const hy = opts.hipOffsetY ?? 42;
  const leg = opts.legLen ?? 48;

  return [
    {
      id: 'torso',
      parent: null,
      joint: { x: 0, y: 0 },
      pivot: { x: 40, y: 48 },
      zIndex: 10,
      visible: true,
      asset: { kind: 'procedural-svg', width: 80, height: 96, offsetX: 0, offsetY: 0, shape: 'torso-base' },
    },
    {
      id: 'clothing',
      parent: 'torso',
      joint: { x: 0, y: 0 },
      pivot: { x: 50, y: 56 },
      zIndex: 12,
      visible: true,
      asset: { kind: 'procedural-svg', width: 100, height: 112, offsetX: 0, offsetY: 0, shape: opts.coatShape },
    },
    {
      id: 'head',
      parent: 'torso',
      joint: { x: 0, y: -50 },
      pivot: { x: 52, y: 92 },
      zIndex: 20,
      visible: true,
      asset: { kind: 'procedural-svg', width: 104, height: 110, offsetX: 0, offsetY: 0, shape: opts.headShape },
    },
    {
      id: 'eyes',
      parent: 'head',
      joint: { x: 0, y: -46 },
      pivot: { x: 32, y: 16 },
      zIndex: 22,
      visible: true,
      asset: { kind: 'procedural-svg', width: 64, height: 32, offsetX: 0, offsetY: 0, shape: 'expressive-eyes' },
    },
    {
      id: 'eyebrows',
      parent: 'head',
      joint: { x: 0, y: -60 },
      pivot: { x: 32, y: 10 },
      zIndex: 23,
      visible: true,
      asset: { kind: 'procedural-svg', width: 64, height: 20, offsetX: 0, offsetY: 0, shape: 'expressive-brows' },
    },
    {
      id: 'mouth',
      parent: 'head',
      joint: { x: 0, y: -22 },
      pivot: { x: 22, y: 12 },
      zIndex: 22,
      visible: true,
      asset: { kind: 'procedural-svg', width: 44, height: 24, offsetX: 0, offsetY: 0, shape: 'lipsync-mouth' },
    },
    {
      id: 'hair',
      parent: 'head',
      joint: { x: 0, y: -56 },
      pivot: { x: 56, y: 48 },
      zIndex: 24,
      visible: true,
      asset: { kind: 'procedural-svg', width: 112, height: 96, offsetX: 0, offsetY: 0, shape: opts.hairShape },
    },
    {
      id: 'accessory',
      parent: 'head',
      joint: { x: 0, y: -48 },
      pivot: { x: 56, y: 40 },
      zIndex: 26,
      visible: true,
      asset: { kind: 'procedural-svg', width: 112, height: 80, offsetX: 0, offsetY: 0, shape: 'accessory-slot' },
    },
    // Far Arm (Left)
    {
      id: 'upperArmL',
      parent: 'torso',
      joint: { x: -sx, y: -32 },
      pivot: { x: 14, y: 10 },
      zIndex: 5,
      visible: true,
      asset: { kind: 'procedural-svg', width: 28, height: 58, offsetX: 0, offsetY: 0, shape: 'sleeve-upper' },
    },
    {
      id: 'forearmL',
      parent: 'upperArmL',
      joint: { x: 0, y: 42 },
      pivot: { x: 13, y: 8 },
      zIndex: 6,
      visible: true,
      asset: { kind: 'procedural-svg', width: 26, height: 54, offsetX: 0, offsetY: 0, shape: 'sleeve-forearm' },
    },
    {
      id: 'handL',
      parent: 'forearmL',
      joint: { x: 0, y: 40 },
      pivot: { x: 12, y: 10 },
      zIndex: 7,
      visible: true,
      asset: { kind: 'procedural-svg', width: 24, height: 24, offsetX: 0, offsetY: 0, shape: 'hand-mitten' },
    },
    // Near Arm (Right)
    {
      id: 'upperArmR',
      parent: 'torso',
      joint: { x: sx, y: -32 },
      pivot: { x: 14, y: 10 },
      zIndex: 16,
      visible: true,
      asset: { kind: 'procedural-svg', width: 28, height: 58, offsetX: 0, offsetY: 0, shape: 'sleeve-upper' },
    },
    {
      id: 'forearmR',
      parent: 'upperArmR',
      joint: { x: 0, y: 42 },
      pivot: { x: 13, y: 8 },
      zIndex: 17,
      visible: true,
      asset: { kind: 'procedural-svg', width: 26, height: 54, offsetX: 0, offsetY: 0, shape: 'sleeve-forearm' },
    },
    {
      id: 'handR',
      parent: 'forearmR',
      joint: { x: 0, y: 40 },
      pivot: { x: 12, y: 10 },
      zIndex: 18,
      visible: true,
      asset: { kind: 'procedural-svg', width: 24, height: 24, offsetX: 0, offsetY: 0, shape: 'hand-mitten' },
    },
    {
      id: 'heldObject',
      parent: 'handR',
      joint: { x: 4, y: 6 },
      pivot: { x: 32, y: 32 },
      zIndex: 19,
      visible: true,
      asset: { kind: 'procedural-svg', width: 64, height: 64, offsetX: 0, offsetY: 0, shape: 'held-prop-slot' },
    },
    // Far Leg (Left)
    {
      id: 'upperLegL',
      parent: 'torso',
      joint: { x: -17, y: hy },
      pivot: { x: 16, y: 10 },
      zIndex: 8,
      visible: true,
      asset: { kind: 'procedural-svg', width: 32, height: leg + 14, offsetX: 0, offsetY: 0, shape: 'trouser-thigh' },
    },
    {
      id: 'lowerLegL',
      parent: 'upperLegL',
      joint: { x: 0, y: leg },
      pivot: { x: 15, y: 8 },
      zIndex: 7,
      visible: true,
      asset: { kind: 'procedural-svg', width: 30, height: leg + 12, offsetX: 0, offsetY: 0, shape: 'trouser-shin' },
    },
    {
      id: 'footL',
      parent: 'lowerLegL',
      joint: { x: 0, y: leg - 2 },
      pivot: { x: 14, y: 10 },
      zIndex: 9,
      visible: true,
      asset: { kind: 'procedural-svg', width: 44, height: 22, offsetX: 0, offsetY: 0, shape: 'shoe-boot' },
    },
    // Near Leg (Right)
    {
      id: 'upperLegR',
      parent: 'torso',
      joint: { x: 17, y: hy },
      pivot: { x: 16, y: 10 },
      zIndex: 14,
      visible: true,
      asset: { kind: 'procedural-svg', width: 32, height: leg + 14, offsetX: 0, offsetY: 0, shape: 'trouser-thigh' },
    },
    {
      id: 'lowerLegR',
      parent: 'upperLegR',
      joint: { x: 0, y: leg },
      pivot: { x: 15, y: 8 },
      zIndex: 13,
      visible: true,
      asset: { kind: 'procedural-svg', width: 30, height: leg + 12, offsetX: 0, offsetY: 0, shape: 'trouser-shin' },
    },
    {
      id: 'footR',
      parent: 'lowerLegR',
      joint: { x: 0, y: leg - 2 },
      pivot: { x: 14, y: 10 },
      zIndex: 15,
      visible: true,
      asset: { kind: 'procedural-svg', width: 44, height: 22, offsetX: 0, offsetY: 0, shape: 'shoe-boot' },
    },
  ];
}

function createManifest(config: {
  id: string;
  displayName: string;
  headShape: string;
  hairShape: string;
  coatShape: string;
  palette: CharacterPalette;
  headScale?: number;
  torsoWidthScale?: number;
  defaultAccessory?: 'none' | 'glasses' | 'crown' | 'peaked-cap' | 'beret' | 'monocle' | 'hardhat';
}): CharacterManifest {
  return CharacterManifestSchema.parse({
    id: config.id,
    displayName: config.displayName,
    dimensions: {
      viewBoxWidth: 320,
      viewBoxHeight: 420,
      groundY: 400,
      rootAnchor: { x: 160, y: 248 },
      headScale: config.headScale ?? 1,
      torsoWidthScale: config.torsoWidthScale ?? 1,
      limbLengthScale: 1,
    },
    palette: config.palette,
    parts: buildStandardParts({
      headShape: config.headShape,
      hairShape: config.hairShape,
      coatShape: config.coatShape,
      headScale: config.headScale,
    }),
    attachmentPoints: {
      leftHand: { x: 0, y: 6 },
      rightHand: { x: 4, y: 6 },
      headTop: { x: 0, y: -92 },
      eyesCenter: { x: 0, y: -46 },
      mouthCenter: { x: 0, y: -22 },
    },
    defaultPose: {
      rootX: 0,
      rootY: 0,
      rootScaleX: 1,
      rootScaleY: 1,
      parts: {
        upperArmL: { rotationDeg: 10, scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0 },
        forearmL: { rotationDeg: -8, scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0 },
        upperArmR: { rotationDeg: -10, scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0 },
        forearmR: { rotationDeg: 8, scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0 },
      },
    },
    expressions: ALL_EXPRESSIONS,
    mouthShapes: ALL_MOUTH_SHAPES,
    supportedAnimations: ALL_ANIMATIONS,
    accessories: [
      { id: 'none', label: 'None', kind: 'none' },
      { id: 'default', label: 'Role Default', kind: config.defaultAccessory ?? 'none' },
      { id: 'glasses', label: 'Scholar Glasses', kind: 'glasses' },
      { id: 'monocle', label: 'Diplomat Monocle', kind: 'monocle' },
      { id: 'peaked-cap', label: 'Officer Cap', kind: 'peaked-cap' },
      { id: 'crown', label: 'Sovereign Crown', kind: 'crown' },
      { id: 'hardhat', label: 'Worker Cap', kind: 'hardhat' },
    ],
    clothingVariants: [
      { id: 'default', label: 'Primary Attire' },
      {
        id: 'formal-gold',
        label: 'Ceremonial Trim',
        primaryCoat: '#182B44',
        secondaryTrim: '#E5B75B',
      },
      {
        id: 'field-slate',
        label: 'Field Coat',
        primaryCoat: '#2F4052',
        secondaryTrim: '#CBD5E1',
      },
    ],
    provenance: {
      author: 'GeoStudio Original Cutout Rig System',
      license: 'Project Original (MIT)',
      commercialUse: true,
      notes: 'Placeholder geometric cutout rig; every slot supports PNG/SVG asset replacement.',
    },
  });
}

export const HISTORIAN_NARRATOR_MANIFEST = createManifest({
  id: 'historian-narrator',
  displayName: 'Dr. Julian Vale (Historian)',
  headShape: 'head-oval',
  hairShape: 'hair-parted',
  coatShape: 'coat-tweed',
  defaultAccessory: 'glasses',
  palette: {
    skin: '#E4BA98',
    hair: '#475569',
    primaryCoat: '#2B3E52',
    secondaryTrim: '#E5B75B',
    shirt: '#F1F5F9',
    trousers: '#1A2736',
    shoes: '#0D1724',
    outline: '#081423',
  },
});

export const DIPLOMAT_ENVOY_MANIFEST = createManifest({
  id: 'diplomat-envoy',
  displayName: 'Envoy Clara Vance',
  headShape: 'head-soft',
  hairShape: 'hair-bob',
  coatShape: 'coat-tailored',
  defaultAccessory: 'none',
  palette: {
    skin: '#D6A482',
    hair: '#292524',
    primaryCoat: '#122742',
    secondaryTrim: '#C85C5C',
    shirt: '#F8FAFC',
    trousers: '#0F1E33',
    shoes: '#08111E',
    outline: '#081423',
  },
});

export const GENERAL_COMMANDER_MANIFEST = createManifest({
  id: 'general-commander',
  displayName: 'Gen. Victor Ward',
  headShape: 'head-square',
  hairShape: 'hair-cropped',
  coatShape: 'coat-epaulet',
  defaultAccessory: 'peaked-cap',
  torsoWidthScale: 1.08,
  palette: {
    skin: '#CFA07E',
    hair: '#1E293B',
    primaryCoat: '#233B3D',
    secondaryTrim: '#E5B75B',
    shirt: '#E2E8F0',
    trousers: '#162628',
    shoes: '#0B1316',
    outline: '#081423',
  },
});

export const CITIZEN_WORKER_MANIFEST = createManifest({
  id: 'citizen-worker',
  displayName: 'Samir Rao (Dockworker)',
  headShape: 'head-round',
  hairShape: 'hair-curly',
  coatShape: 'coat-vest',
  defaultAccessory: 'hardhat',
  palette: {
    skin: '#C48F68',
    hair: '#171717',
    primaryCoat: '#7C4D34',
    secondaryTrim: '#E5B75B',
    shirt: '#E5E7EB',
    trousers: '#334155',
    shoes: '#1E293B',
    outline: '#081423',
  },
});

export const MONARCH_RULER_MANIFEST = createManifest({
  id: 'monarch-ruler',
  displayName: 'Regent Aurelia IV',
  headShape: 'head-oval',
  hairShape: 'hair-wavy',
  coatShape: 'coat-royal',
  defaultAccessory: 'crown',
  headScale: 1.04,
  palette: {
    skin: '#ECC5A8',
    hair: '#5C3A21',
    primaryCoat: '#7A2525',
    secondaryTrim: '#E5B75B',
    shirt: '#FBF5E6',
    trousers: '#3B1919',
    shoes: '#1C0D0D',
    outline: '#081423',
  },
});

/**
 * Sixth variant proving external PNG head + external SVG coat asset replacement
 * without changing any FK bone hierarchy, animations, or lip-sync logic.
 */
export const CUSTOM_PNG_DEMO_MANIFEST: CharacterManifest = CharacterManifestSchema.parse(
  withReplacedPartAssets(HISTORIAN_NARRATOR_MANIFEST, {
    head: {
      kind: 'png-file',
      src: 'cartoon/demo-custom-head.png',
      width: 120,
      height: 120,
      offsetX: 0,
      offsetY: 0,
      pivot: { x: 60, y: 100 },
    },
    clothing: {
      kind: 'svg-file',
      src: 'cartoon/demo-custom-coat.svg',
      width: 106,
      height: 120,
      offsetX: 0,
      offsetY: 0,
      pivot: { x: 53, y: 60 },
    },
  })
);
CUSTOM_PNG_DEMO_MANIFEST.id = 'custom-png-demo';
CUSTOM_PNG_DEMO_MANIFEST.displayName = 'Custom PNG/SVG Asset Swap Demo';

export const CHARACTER_MANIFEST_REGISTRY: Record<string, CharacterManifest> = {
  [HISTORIAN_NARRATOR_MANIFEST.id]: HISTORIAN_NARRATOR_MANIFEST,
  [DIPLOMAT_ENVOY_MANIFEST.id]: DIPLOMAT_ENVOY_MANIFEST,
  [GENERAL_COMMANDER_MANIFEST.id]: GENERAL_COMMANDER_MANIFEST,
  [CITIZEN_WORKER_MANIFEST.id]: CITIZEN_WORKER_MANIFEST,
  [MONARCH_RULER_MANIFEST.id]: MONARCH_RULER_MANIFEST,
  [CUSTOM_PNG_DEMO_MANIFEST.id]: CUSTOM_PNG_DEMO_MANIFEST,
};

export function getCharacterManifest(
  manifestOrId: string | CharacterManifest
): CharacterManifest {
  if (typeof manifestOrId !== 'string') return manifestOrId;
  return CHARACTER_MANIFEST_REGISTRY[manifestOrId] ?? HISTORIAN_NARRATOR_MANIFEST;
}
