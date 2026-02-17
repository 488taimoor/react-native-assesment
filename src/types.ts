export type PermissionStatus =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unavailable'
  | 'loading';

export interface AppPermissions {
  camera: PermissionStatus;
  microphone: PermissionStatus;
  allGranted: boolean;
  isLoading: boolean;
  request: () => Promise<void>;
  openSettings: () => void;
  isBlocked: boolean;
}

export type CameraPosition = 'front' | 'back';
