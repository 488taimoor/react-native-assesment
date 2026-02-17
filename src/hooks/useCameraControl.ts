import {useCallback, useState} from 'react';
import {useCameraDevice} from 'react-native-vision-camera';
import type {CameraPosition} from '../types';

export function useCameraControl() {
  const [position, setPosition] = useState<CameraPosition>('front');
  const [isMicOn, setIsMicOn] = useState(true);

  const device = useCameraDevice(position);

  const toggleCamera = useCallback(() => {
    setPosition(prev => (prev === 'front' ? 'back' : 'front'));
  }, []);

  const toggleMicrophone = useCallback(() => {
    setIsMicOn(prev => !prev);
  }, []);

  return {
    device,
    position,
    isMicOn,
    toggleCamera,
    toggleMicrophone,
    isActive: true,
  };
}
