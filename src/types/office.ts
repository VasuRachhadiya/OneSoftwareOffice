export type EmployeeId =
  | 'research'
  | 'architect'
  | 'designer'
  | 'frontend'
  | 'backend'
  | 'database'
  | 'copywriter'
  | 'qa'
  | 'security'
  | 'devops'
  | 'boss'
  | 'hr'
  | 'manager'
  | 'receptionist'
  | 'doorman';

export type BuilderEmployeeId = Exclude<
  EmployeeId,
  'boss' | 'hr' | 'manager' | 'receptionist' | 'doorman'
>;

export type EmployeeStatus = 'idle' | 'working' | 'waiting' | 'done';

export type FacialExpression = 'focused' | 'happy' | 'thinking' | 'celebrating' | 'relaxed';

export type HairStyle = 'bun' | 'ponytail' | 'fade' | 'curly' | 'parted' | 'spiky' | 'bob' | 'executive';

export type OutfitType =
  | 'hoodie'
  | 'blazer'
  | 'collared'
  | 'sweater'
  | 'cardigan'
  | 'reception'
  | 'doorman';

export type OutfitPattern = 'solid' | 'stripe' | 'plaid' | 'trim' | 'knit';

export type ShoeStyle = 'sneakers' | 'loafers' | 'formal' | 'boots';

export type AccessoryType = 'glasses' | 'headphones' | 'lanyard' | 'watch' | 'cap' | 'badge';

export type CabinId =
  | 'boss'
  | 'conference'
  | 'server'
  | 'hr'
  | 'manager'
  | 'restroom_men'
  | 'restroom_women';

export type ActivityZone =
  | 'desk'
  | 'coffee'
  | 'lunch'
  | 'gaming'
  | 'restroom'
  | 'patio'
  | 'hallway'
  | 'reception'
  | 'door'
  | 'hr'
  | 'manager'
  | 'boss';

export interface EmployeeAppearance {
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfitType: OutfitType;
  outfitColor: string;
  accentColor: string;
  pantsColor: string;
  pattern: OutfitPattern;
  shoeStyle: ShoeStyle;
  shoeColor: string;
  accessories: AccessoryType[];
  heightScale: number;
}

export interface EmployeeStaticProfile {
  id: EmployeeId;
  name: string;
  role: string;
  shortRole: string;
  department: 'Builders' | 'Operations';
  deskLabel: string;
  isBuilder: boolean;
  /** Seated or standing home position in world coordinates */
  homePosition: [number, number, number];
  /** Rotation Y (radians) when facing their desk/station */
  homeRotationY: number;
  /** Monitor center world position for camera focus & data pulses (if applicable) */
  monitorPosition?: [number, number, number];
  /** Normal vector pointing from monitor toward viewer */
  monitorNormal?: [number, number, number];
  /** Desk center position (for furniture placement) */
  deskPosition?: [number, number, number];
  /** Chair position (for furniture placement) */
  chairPosition?: [number, number, number];
  /** Does the character sit at home? */
  seatedAtHome: boolean;
  /** Task pipeline phase (0..4 for builders) */
  phase?: number;
  /** Dependencies in builder DAG */
  dependsOn?: BuilderEmployeeId[];
  /** Primary virtual file output path */
  primaryOutputPath?: string;
  /** Monitor theme color */
  accentColor: string;
  /** Bio displayed in HR panel & Workstation OS */
  personalityBio: string;
  /** Default system prompt instruction */
  defaultSystemPrompt: string;
  /** Skills tags */
  skills: string[];
  appearance: EmployeeAppearance;
}

export interface EmployeeRuntimeState {
  status: EmployeeStatus;
  expression: FacialExpression;
  progress: number; // 0..100
  currentTask: string;
  thoughtLog: string[];
  outputText: string;
  outputLanguage: 'markdown' | 'json' | 'css' | 'tsx' | 'typescript' | 'sql' | 'html' | 'javascript';
  outputFilePath: string;
  tasksCompleted: number;
  lastUpdated: number;
  /** Wandering / living office autonomy */
  targetZone: ActivityZone;
  targetPosition: [number, number, number];
  customPromptOverride: string;
  activityHistory: string[];
}

export interface ProjectFile {
  path: string;
  content: string;
  language: 'html' | 'css' | 'javascript' | 'typescript' | 'tsx' | 'json' | 'sql' | 'markdown';
  author: EmployeeId;
  updatedAt: number;
}

export interface DataPulseEvent {
  id: string;
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  label: string;
  createdAt: number;
  durationMs: number;
}

export interface IntercomMessage {
  id: string;
  sender: EmployeeId | 'boss' | 'system';
  senderName: string;
  text: string;
  kind: 'command' | 'handoff' | 'arrival' | 'complete' | 'info' | 'error';
  timestamp: number;
}

export interface ClientTicket {
  id: string;
  clientName: string;
  company: string;
  title: string;
  templateId: string;
  brief: string;
  priority: 'Urgent' | 'High' | 'Normal';
  budget: string;
  receivedAt: string;
  status: 'pending' | 'routed' | 'completed';
}

export interface ProjectTemplate {
  id: string;
  name: string;
  tagline: string;
  category: string;
  accentColor: string;
  prompt: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  prompt: string;
  templateId: string;
  mode: 'demo' | 'gemini';
  createdAt: number;
  completedAt: number;
  status: 'building' | 'completed' | 'error';
  files: Record<string, ProjectFile>;
  blueprintSummary: string;
  pipelineStage: number; // 0..5
  qaSummary?: { passed: number; total: number; notes: string[] };
  securityScore?: number;
  previewHtml?: string;
}

export type GraphicsQuality = 'performance' | 'balanced' | 'ultra';

export type TimeOfDayMode = 'auto' | 'day' | 'golden' | 'evening';

export type RoomPresetId =
  | 'full'
  | 'boss'
  | 'workstations'
  | 'hr'
  | 'reception'
  | 'conference'
  | 'lounge';

export interface RoomPreset {
  id: RoomPresetId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  description: string;
}

export interface WalkWaypoint {
  id: string;
  zone: ActivityZone;
  position: [number, number, number];
  facingY: number;
  seated: boolean;
}
