import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type {AppPermissions} from '../types';

interface PermissionGateProps {
  permissions: AppPermissions;
  children: React.ReactNode;
}

export function PermissionGate({permissions, children}: PermissionGateProps) {
  if (permissions.isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.text}>Checking permissions...</Text>
      </View>
    );
  }

  if (permissions.allGranted) {
    return <>{children}</>;
  }

  return (
    <View style={styles.centered}>
      <Text style={styles.title}>Permissions Required</Text>
      <Text style={styles.text}>
        This app needs access to your camera and microphone to function.
      </Text>

      {permissions.camera !== 'granted' && (
        <Text style={styles.detail}>
          Camera:{' '}
          {permissions.camera === 'blocked'
            ? 'Permanently denied'
            : 'Not granted'}
        </Text>
      )}
      {permissions.microphone !== 'granted' && (
        <Text style={styles.detail}>
          Microphone:{' '}
          {permissions.microphone === 'blocked'
            ? 'Permanently denied'
            : 'Not granted'}
        </Text>
      )}

      {permissions.isBlocked ? (
        <TouchableOpacity
          style={styles.button}
          onPress={permissions.openSettings}>
          <Text style={styles.buttonText}>Open Settings</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.button} onPress={permissions.request}>
          <Text style={styles.buttonText}>Grant Permissions</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#000',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    color: '#CCC',
    textAlign: 'center',
    marginBottom: 8,
  },
  detail: {
    fontSize: 14,
    color: '#F88',
    marginTop: 4,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
