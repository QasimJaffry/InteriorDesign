# Interio

Take a photo of your room, the app works out what furniture is in it on the phone itself, and then you can drop 3D pieces into the room in AR to see how they'd look before buying.

This started as my university final year project. I rebuilt it in 2026 with Expo and kept going. It's not on the stores.

## What it does

- Scan: one photo goes through Google's ML Kit object detection on the device. Nothing is uploaded to classify it
- After the scan you get layout tips and catalogue pieces that match what it found
- AR: place GLB furniture models with ViroReact, then drag to move, pinch to resize and twist to rotate
- Save favourites to Firestore, with a local copy so they still show offline
- Works without Firebase too: it falls back to a local guest user and keeps everything on the phone

## Stack

Expo SDK 53 with Expo Router, React Native 0.79 and TypeScript. Zustand for state. Firebase Auth and Firestore. `@infinitered/react-native-mlkit-object-detection` for the scan, `@reactvision/react-viro` for AR, `expo-camera`, and AsyncStorage plus `expo-file-system` for offline data. The New Architecture is on because ViroReact needs it.

## Run it

You need a real phone. ML Kit and AR don't work in a simulator or in Expo Go.

```bash
npm install
cp .env.example .env    # your Firebase web config
npx expo run:ios        # or npx expo run:android
```

Use `expo run:*`, not `expo start`, because ViroReact and ML Kit need a native build. After changing native config, run `npx expo prebuild --clean`.

In Firebase, turn on email/password auth and Firestore, then deploy the rules with `firebase deploy --only firestore:rules`.

The web build runs too, but the camera and AR screens just show placeholders there.

## Where things are

- `app/(tabs)`: home, camera, AR, saved and profile
- `app/post-scan.tsx`: results after a scan
- `components/ar/InteractiveAR.tsx`: the AR scene and gestures
- `lib/mlLabelMap.ts`: maps ML Kit labels to furniture types. Add to it to support more kinds of furniture

## Not done yet

- Models load at a fixed starting size, not real-world dimensions, so you size them by hand
- Only one small test file and no CI
