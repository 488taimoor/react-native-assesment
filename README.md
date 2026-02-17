# MyApp - Camera Preview & VoIP Notifications

A single-screen React Native app with live camera preview, runtime permission handling, and VoIP-style incoming call notifications that persist when the app is minimized.

## Features

- **Camera Preview** - Full-screen live camera feed using `react-native-vision-camera`
- **Camera Controls** - Toggle front/back camera and mute/unmute microphone
- **Permission Handling** - Custom `useAppPermissions` hook with graceful denied/blocked state handling and System Settings redirect
- **VoIP Notifications** - High-priority incoming call notifications via `@notifee/react-native` with Accept/Decline actions
- **Background Support** - Notifications trigger and respond to actions even when the app is backgrounded or killed

## Tech Stack

- React Native 0.84.0 (New Architecture)
- React 19.2.3
- TypeScript 5.8
- react-native-vision-camera 4.7.3
- react-native-permissions 5.4.4
- @notifee/react-native 9.1.8

## Prerequisites

- Node.js >= 20
- npm
- **iOS**: Xcode 16+, CocoaPods, physical device (camera doesn't work on simulator)
- **Android**: Android Studio, Android SDK 36, emulator or physical device

## Setup

### 1. Install dependencies

```bash
cd MyApp
npm install
```

### 2. iOS Setup

```bash
cd ios
pod install
cd ..
```

### 3. Run

**iOS** (physical device recommended):
```bash
npx react-native run-ios
```

**Android**:
```bash
npx react-native run-android
```

**Metro bundler** (if not auto-started):
```bash
npx react-native start
```

## Project Structure

```
MyApp/
  App.tsx                              # Main screen - wires permissions, camera, notifications
  index.js                             # Entry point + background notification handler
  src/
    types.ts                           # Shared TypeScript types
    hooks/
      useAppPermissions.ts             # Camera + Microphone permission hook
      useCameraControl.ts              # Camera device toggle + mic mute state
    services/
      notificationService.ts           # Notifee channel, triggerIncomingCall(), event handler
    components/
      PermissionGate.tsx               # Permission barrier UI (grant/settings buttons)
      CameraPreview.tsx                # VisionCamera preview + overlay controls
  ios/
    MyApp/Info.plist                    # NSCameraUsageDescription, NSMicrophoneUsageDescription
    Podfile                            # CocoaPods config with permission handlers
  android/
    app/src/main/AndroidManifest.xml   # CAMERA, RECORD_AUDIO, POST_NOTIFICATIONS permissions
```

## Configuration

### iOS (Info.plist)

The following usage descriptions are configured:
- `NSCameraUsageDescription` - Camera access for video calling
- `NSMicrophoneUsageDescription` - Microphone access for voice calling

### Android (AndroidManifest.xml)

The following permissions are declared:
- `CAMERA` - Camera hardware access
- `RECORD_AUDIO` - Microphone access
- `POST_NOTIFICATIONS` - Show notifications (Android 13+)
- `USE_FULL_SCREEN_INTENT` - Lock screen call UI (Android 14+)
- `VIBRATE` - Notification vibration

The main activity includes `showWhenLocked` and `turnScreenOn` attributes for lock-screen call presentation.

## Architecture

### Data Flow

```
index.js
  |-- notifee.onBackgroundEvent(handler)    # Works even when app is killed
  |-- App
       |-- useAppPermissions()              # Permission state management
       |-- useCameraControl()               # Camera device + mic state
       |-- notifee.onForegroundEvent()      # In-app notification events
       |-- PermissionGate
            |-- CameraPreview
                 |-- <Camera /> (full-screen)
                 |-- Controls: Flip | Mute | Simulate Call
```

### Permission Flow

1. On launch, `useAppPermissions` checks current permission status
2. If not granted, `PermissionGate` shows a request button
3. If permanently denied (blocked), shows "Open Settings" button
4. On return from Settings, `AppState` listener re-checks permissions automatically

### Notification Flow

1. "Simulate Call" button triggers `triggerIncomingCall()`
2. Android: Creates HIGH importance channel with `fullScreenAction` + ongoing notification
3. iOS: Uses `timeSensitive` interruption level with communication info
4. Accept action: Opens app and dismisses notification
5. Decline action: Dismisses notification silently
6. Background handler registered in `index.js` ensures actions work when app is killed
