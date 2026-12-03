export type PersonaId = 'farid' | 'ayesha' | 'rohan' | 'ananya' | 'kabir' | 'nova';

export type ExpressionType = 'neutral' | 'talking' | 'smiling' | 'thoughtful' | 'surprised' | 'focused' | 'laughing';

export type CameraSpatialMode = 'normal' | 'close-up' | 'wide-desk' | 'inspect-document';

export type LanguageMode = 'en' | 'bn';

export interface Persona {
  id: PersonaId;
  name: string;
  bengaliName: string;
  role: string;
  bengaliRole: string;
  category: 'founder' | 'education' | 'executive' | 'companion' | 'fitness' | 'tech';
  gender: 'female' | 'male';
  photoUrl?: string;
  avatarTheme: {
    accentColor: string;
    bgGradient: string;
    badgeColor: string;
    studioBg: string;
    hairColor: string;
    skinColor: string;
    clothingColor: string;
    accessories?: 'glasses' | 'headset' | 'tie' | 'sweatband' | 'cyber-visor';
  };
  voiceSettings: {
    pitch: number;
    rate: number;
    lang: string;
    gender: 'female' | 'male';
    voiceLabelBn?: string;
    voiceLabelEn?: string;
  };
  bio: string;
  bengaliBio: string;
  systemPrompt: string;
  samplePrompts: { en: string; bn: string }[];
  defaultExpression: ExpressionType;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  emotion?: ExpressionType;
  spatialAction?: {
    type: 'zoom_in' | 'zoom_out' | 'inspect_doc' | 'whiteboard_write' | 'camera_advice';
    details?: string;
  };
  visionInspection?: {
    summary: string;
    spatialAdvice?: string;
    objectsDetected?: string[];
  };
  driveFileReference?: {
    name: string;
    id: string;
    summary?: string;
  };
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size: string;
  iconType: 'document' | 'pdf' | 'spreadsheet' | 'presentation' | 'image' | 'notes';
  contentPreview: string;
  lastModified: string;
  tags: string[];
}

export interface WhiteboardItem {
  id: string;
  title: string;
  content: string;
  type: 'note' | 'code' | 'formula' | 'action_item' | 'summary';
  author: string;
  timestamp: string;
}

export interface SpatialDetection {
  label: string;
  confidence: number;
  box?: [number, number, number, number]; // [ymin, xmin, ymax, xmax] 0-100%
  spatialGuidance?: string;
}

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
  createdAt?: string;
  lastLoginAt?: string;
  preferredLanguage?: LanguageMode;
  favoritePersonaId?: PersonaId;
}

export interface UserCallSession {
  id: string;
  userId: string;
  personaId: PersonaId;
  personaName: string;
  startTime: string;
  endTime?: string;
  durationSeconds: number;
  messagesCount: number;
  driveFileAttached?: string;
  topicSummary?: string;
  whiteboardNotesCount?: number;
}

export interface UserSettings {
  preferredLanguage: LanguageMode;
  favoritePersonaId: PersonaId;
  autoVoiceSpeech: boolean;
  spatialVisionEnabled: boolean;
  cameraPerspective: CameraSpatialMode;
  speechPitch: number;
  speechRate: number;
}

export type VirtualBackgroundId = 'default' | 'library' | 'science-lab' | 'outer-space';

export interface VirtualBackground {
  id: VirtualBackgroundId;
  name: string;
  bnName: string;
  imageUrl?: string;
  prompt: string;
}

