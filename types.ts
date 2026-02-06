
export enum SceneType {
  BUREAUCRACY = 'BUREAUCRACY',
  THE_TURN = 'THE_TURN',
  REAL_WORLD = 'REAL_WORLD',
  HUMAN_IMPACT = 'HUMAN_IMPACT',
  GRAND_FINALE = 'GRAND_FINALE',
  CUSTOM = 'CUSTOM',
  DOC_THE_THEME = 'DOC_THEME',
  SCRIPT_TAKE = 'SCRIPT_TAKE',
  OSC_EVIDENCE = 'OSC_EVIDENCE',
  OSC_GOVERNANCE = 'OSC_GOVERNANCE',
  MASTER_TAKE = 'MASTER_TAKE'
}

export type CameraMovement = 'STATIC' | 'DOLLY_IN' | 'PAN_LEFT' | 'TILT_UP' | 'CRANE_SHOT' | 'HANDHELD_SHAKY' | 'DRONE_ORBIT';
export type LensType = '35MM_PRIME' | 'ANAMORPHIC' | 'WIDE_14MM' | 'MACRO' | 'TELEPHOTO_85MM';
export type LightingStyle = 'NATURAL' | 'GOLDEN_HOUR' | 'HIGH_KEY' | 'NOIR_CONTRAST' | 'SOFT_REMBRANDT';

export enum OSCProjectType {
  GRANT_APPLICATION = 'GRANT_APPLICATION',
  EXPENSE_JUSTIFICATION = 'EXPENSE_JUSTIFICATION',
  ACCOUNTABILITY_REPORT = 'ACCOUNTABILITY_REPORT'
}

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:3';
export type CaptionTemplate = 'DYNAMIC' | 'NETFLIX' | 'PREMIERE' | 'IMPACT' | 'CINEMA_MODERN' | 'OSC_COMPLIANCE';
export type LUTType = 'NONE' | 'NOIR' | 'GOLDEN' | 'TEAL_ORANGE' | 'CYBERPUNK' | 'VINTAGE' | 'HORROR_BLUE' | 'DESERT_HEAT';

export enum SceneStatus {
  DRAFT = 'DRAFT',
  INTERNAL_REVIEW = 'INTERNAL_REVIEW',
  CLIENT_REVIEW = 'CLIENT_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  AUDITED = 'AUDITED',
  MASTERED = 'MASTERED'
}

export enum AuditEventType {
  PROJECT_CREATED = 'PROJECT_CREATED',
  EVIDENCE_LINKED = 'EVIDENCE_LINKED',
  VIDEO_RENDER_STARTED = 'VIDEO_RENDER_STARTED',
  VIDEO_RENDER_COMPLETED = 'VIDEO_RENDER_COMPLETED',
  AUDIO_GENERATION_COMPLETED = 'AUDIO_GENERATION_COMPLETED',
  VERSION_SAVED = 'VERSION_SAVED',
  EXPORT_PROVENANCE = 'EXPORT_PROVENANCE',
  STATUS_CHANGED = 'STATUS_CHANGED',
  MASTER_SIGN = 'MASTER_SIGN'
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  eventType?: AuditEventType;
  meta?: Record<string, any>;
  previousHash?: string;
  hash?: string;
}

export interface Evidence {
  id: string;
  type: 'PHOTO' | 'VIDEO' | 'DOCUMENT' | 'RECEIPT';
  label: string;
  description: string;
  activityLink: string;
  metaData: {
    expenseId?: string;
    value?: string;
    provider?: string;
    date: string;
  };
  fileUrl?: string;
  isSensitive: boolean;
}

export interface ProductTag {
  id: string;
  name: string;
  price: string;
  link: string;
  timestamp: number;
  coordinates: { x: number; y: number };
}

export interface GrowthInsight {
  score: number;
  predictedRetention: number;
  bestPlatform: 'TIKTOK' | 'INSTAGRAM' | 'LINKEDIN';
  reasoning: string;
}

export interface ProjectVersion {
  id: string;
  label: string;
  createdAt: string;
  videoUrl?: string;
  audioUrl?: string;
  prompt: string;
  visualSettings: VisualSettings;
}

export interface ProjectAsset {
  id: string;
  name: string;
  type: string;
  data: string;
  previewUrl?: string;
  licenseType: 'OWNED' | 'STOCK' | 'CRITICAL';
  expiryDate?: string;
}

export interface VisualSettings {
  lut: LUTType;
  showLetterbox: boolean;
  showFilmGrain: boolean;
  showCameraHUD: boolean;
  vignette: number;
  chromaticAberration: boolean;
  blur: number;
  resolution: '720p' | '1080p' | '4K';
  upscaleFactor: number;
  isColorMatched: boolean;
  interpolationMode: 'NORMAL' | 'SMOOTH_24' | 'FLOW_60';
  cameraMovement?: CameraMovement;
  lens?: LensType;
  lighting?: LightingStyle;
}

export interface AudioSettings {
  volume: number;
  ducking: boolean;
  eqLow: number;
  eqMid: number;
  eqHigh: number;
  isAIEnhanced: boolean;
  captionTemplate: CaptionTemplate;
  isMagicCutActive: boolean;
  noiseReduction: number;
  dialogueIsolation: number;
  adaptiveNoiseReduction: number;
  deReverb: number;
  autoLoudness: boolean;
  speechDuckingSensitivity: number;
  stems: {
    voice: number;
    music: number;
    ambience: number;
  };
}

export interface Annotation {
  x: number;
  y: number;
  type: 'CIRCLE' | 'SQUARE' | 'ARROW';
  color: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: number;
  createdAt: string;
  isResolved: boolean;
  annotation?: Annotation;
  versionId: string;
}

export interface TimedCaption {
  word: string;
  start: number;
  end: number;
  isFiller?: boolean;
  isDeleted?: boolean;
  speaker?: string;
}

export interface Highlight {
  id: string;
  start: number;
  end: number;
  label: string;
}

export interface UsageStats {
  totalGenerations: number;
  totalTokens: number;
  estimatedUSD: number;
}

export interface BrandKit {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  allowedKeywords: string[];
  forbiddenElements: string[];
  oscProfile?: {
    organizationName: string;
    cnpj: string;
  };
}

export interface VoiceProfile {
  id: string;
  name: string;
  previewUrl?: string;
}

export interface CreativeVariation {
  id: string;
  context: string;
  prompt: string;
  status: 'DRAFT' | 'GENERATING' | 'READY';
}

export interface Scene {
  id: string;
  type: SceneType;
  title: string;
  description: string;
  prompt: string;
  timecode: string;
  style: string;
  concept: string;
  scriptText?: string;
  audioData?: string; // Base64 PCM
  videoUrl?: string;
  audioUrl?: string;
  originalVideoUri?: string;
  visualSettings?: VisualSettings;
  audioSettings?: AudioSettings;
  status: SceneStatus;
  comments: Comment[];
  versions: ProjectVersion[];
  activeVersionId: string;
  evidenceId?: string;
  timedCaptions?: TimedCaption[];
  growthInsight?: GrowthInsight;
  productTags?: ProductTag[];
}

export interface VideoGenerationState {
  isGenerating: boolean;
  status: string;
  videoUrl?: string;
  audioUrl?: string;
  error?: string;
  operationId?: string;
  aspectRatio?: AspectRatio;
  isMasterMode?: boolean;
}
