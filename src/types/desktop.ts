export type AppId =
  | 'files'
  | 'notes'
  | 'calculator'
  | 'terminal'
  | 'music'
  | 'browser'
  | 'calendar'
  | 'photos'
  | 'games'
  | 'settings'
  | 'trash';

export interface AppMetadata {
  id: AppId;
  name: string;
  icon: string;
  description: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth?: number;
  minHeight?: number;
  category: 'productivity' | 'utilities' | 'media' | 'system' | 'games';
}

export interface WindowInstance {
  id: string;
  appId: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  prevPosition?: { x: number; y: number };
  prevSize?: { width: number; height: number };
  zIndex: number;
  customData?: any;
}

export type ThemeMode = 'dark' | 'light' | 'midnight' | 'sunset';
export type AccentColor = 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'cyan';

export interface DesktopSettings {
  wallpaper: string;
  wallpaperType: 'photo' | 'gradient' | 'abstract';
  theme: ThemeMode;
  accentColor: AccentColor;
  soundEnabled: boolean;
  dockPosition: 'bottom' | 'top';
  dockMagnification: boolean;
  showDesktopIcons: boolean;
  systemVolume: number;
  brightness: number;
}

export interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'text' | 'image' | 'code' | 'audio';
  content?: string;
  parentId: string | null;
  size?: string;
  updatedAt: string;
  icon?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  category: string;
  isPinned?: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  color?: string;
  description?: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  appId?: AppId;
  icon?: string;
}
