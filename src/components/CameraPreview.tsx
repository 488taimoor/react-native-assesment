import React, {useRef} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Camera} from 'react-native-vision-camera';
import type {CameraDevice} from 'react-native-vision-camera';

interface CameraPreviewProps {
  device: CameraDevice | undefined;
  isActive: boolean;
  isMicOn: boolean;
  onToggleCamera: () => void;
  onToggleMicrophone: () => void;
  onTriggerCall: () => void;
}

export function CameraPreview({
  device,
  isActive,
  isMicOn,
  onToggleCamera,
  onToggleMicrophone,
  onTriggerCall,
}: CameraPreviewProps) {
  const cameraRef = useRef<Camera>(null);

  if (!device) {
    return (
      <View style={styles.noCameraContainer}>
        <Text style={styles.noCameraText}>No camera device available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        audio={isMicOn}
      />

      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={onToggleCamera}>
          <Text style={styles.controlIcon}>Flip</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={onToggleMicrophone}>
          <Text style={styles.controlIcon}>{isMicOn ? 'Mute' : 'Unmute'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.callButton]}
          onPress={onTriggerCall}>
          <Text style={styles.controlIcon}>Simulate Call</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  noCameraContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  noCameraText: {
    color: '#FFF',
    fontSize: 16,
  },
  controls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 20,
  },
  controlButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    minWidth: 70,
  },
  callButton: {
    backgroundColor: 'rgba(0, 128, 0, 0.7)',
  },
  controlIcon: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
