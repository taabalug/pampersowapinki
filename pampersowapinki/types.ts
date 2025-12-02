
export enum VideoSourceType {
  LOCAL = 'LOCAL',
  YOUTUBE = 'YOUTUBE',
  TIKTOK = 'TIKTOK',
  GENERIC = 'GENERIC',
  KICK = 'KICK'
}

export interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  sourceType: VideoSourceType;
  youtubeId: string;
  localFileUrl: string | null;
  remoteUrl: string; // Dla TikToka, Kicka (nazwa kanału) i bezpośrednich linków MP4
}

export interface ChatConfig {
  channel: string;
}

export interface SyncEvent {
  type: 'PLAY' | 'PAUSE' | 'SEEK' | 'CHANGE_SOURCE' | 'SYNC_REQUEST';
  payload: any;
  timestamp: number;
}
