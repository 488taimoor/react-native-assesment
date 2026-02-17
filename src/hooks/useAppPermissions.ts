import {useCallback, useEffect, useState} from 'react';
import {AppState, Linking, Platform} from 'react-native';
import {
  check,
  requestMultiple,
  openSettings,
  PERMISSIONS,
  RESULTS,
  type Permission,
  type PermissionStatus as RNPermissionStatus,
} from 'react-native-permissions';
import type {AppPermissions, PermissionStatus} from '../types';

const CAMERA_PERMISSION: Permission = Platform.select({
  ios: PERMISSIONS.IOS.CAMERA,
  android: PERMISSIONS.ANDROID.CAMERA,
})!;

const MICROPHONE_PERMISSION: Permission = Platform.select({
  ios: PERMISSIONS.IOS.MICROPHONE,
  android: PERMISSIONS.ANDROID.RECORD_AUDIO,
})!;

function mapStatus(status: RNPermissionStatus): PermissionStatus {
  switch (status) {
    case RESULTS.GRANTED:
    case RESULTS.LIMITED:
      return 'granted';
    case RESULTS.DENIED:
      return 'denied';
    case RESULTS.BLOCKED:
      return 'blocked';
    case RESULTS.UNAVAILABLE:
      return 'unavailable';
    default:
      return 'denied';
  }
}

export function useAppPermissions(): AppPermissions {
  const [camera, setCamera] = useState<PermissionStatus>('loading');
  const [microphone, setMicrophone] = useState<PermissionStatus>('loading');

  const checkPermissions = useCallback(async () => {
    const [camStatus, micStatus] = await Promise.all([
      check(CAMERA_PERMISSION),
      check(MICROPHONE_PERMISSION),
    ]);
    setCamera(mapStatus(camStatus));
    setMicrophone(mapStatus(micStatus));
  }, []);

  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  // Re-check when returning from Settings
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        checkPermissions();
      }
    });
    return () => subscription.remove();
  }, [checkPermissions]);

  const requestPermissions = useCallback(async () => {
    const statuses = await requestMultiple([
      CAMERA_PERMISSION,
      MICROPHONE_PERMISSION,
    ]);
    setCamera(mapStatus(statuses[CAMERA_PERMISSION]));
    setMicrophone(mapStatus(statuses[MICROPHONE_PERMISSION]));
  }, []);

  const handleOpenSettings = useCallback(() => {
    openSettings().catch(() => {
      Linking.openSettings();
    });
  }, []);

  const isLoading = camera === 'loading' || microphone === 'loading';
  const allGranted = camera === 'granted' && microphone === 'granted';
  const isBlocked = camera === 'blocked' || microphone === 'blocked';

  return {
    camera,
    microphone,
    allGranted,
    isLoading,
    request: requestPermissions,
    openSettings: handleOpenSettings,
    isBlocked,
  };
}
