import React, {useCallback, useEffect} from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';
import notifee from '@notifee/react-native';

import {useAppPermissions} from './src/hooks/useAppPermissions';
import {useCameraControl} from './src/hooks/useCameraControl';
import {PermissionGate} from './src/components/PermissionGate';
import {CameraPreview} from './src/components/CameraPreview';
import {
  triggerIncomingCall,
  handleNotificationEvent,
} from './src/services/notificationService';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const permissions = useAppPermissions();
  const {device, isMicOn, toggleCamera, toggleMicrophone, isActive} =
    useCameraControl();

  useEffect(() => {
    const unsubscribe = notifee.onForegroundEvent(handleNotificationEvent);
    return () => unsubscribe();
  }, []);

  const handleTriggerCall = useCallback(async () => {
    try {
      await triggerIncomingCall('Jane Smith');
    } catch (error) {
      console.error('Failed to trigger incoming call notification:', error);
    }
  }, []);

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <PermissionGate permissions={permissions}>
        <CameraPreview
          device={device}
          isActive={isActive}
          isMicOn={isMicOn}
          onToggleCamera={toggleCamera}
          onToggleMicrophone={toggleMicrophone}
          onTriggerCall={handleTriggerCall}
        />
      </PermissionGate>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});

export default App;
