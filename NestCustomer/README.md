# Nest Grocery — Customer (React Native CLI)

Official **React Native CLI** app (TypeScript). Not Expo. Talks to the existing Django API at `/api`.

## Prerequisites

- Node 22.11+
- JDK 17
- Android Studio + Android SDK (Android 15/16 emulator recommended)
- For iOS: macOS, Xcode, CocoaPods
- Django running: `http://127.0.0.1:8000`

Android emulator uses `http://10.0.2.2:8000/api` (host machine). iOS simulator uses `http://127.0.0.1:8000/api`.

## Install

```bash
cd NestCustomer
npm install
```

iOS only:

```bash
cd ios && pod install && cd ..
```

## Run

```bash
# Metro
npx react-native start

# Android (other terminal, emulator running)
npx react-native run-android

# iOS (macOS)
npx react-native run-ios
```

## Build

```bash
# Android release
cd android && ./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk

# iOS: open ios/NestCustomer.xcworkspace in Xcode → Product → Archive
```

## Troubleshoot

- **Unable to load script**: start Metro first (`npx react-native start --reset-cache`)
- **Android cannot reach API**: use `10.0.2.2`, not `127.0.0.1`; Django `ALLOWED_HOSTS` includes `*`
- **Cleartext HTTP blocked**: debug manifest sets `usesCleartextTraffic=true`
- **SDK not found**: set `ANDROID_HOME`
- **Node version**: RN 0.87 wants Node >= 22.11
- **Port 8081 in use**: `npx react-native start --port 8082`

## Not in this backend

No wishlist or push-notification APIs exist in Django. Those screens were not invented.
