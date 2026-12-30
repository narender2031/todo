# Offline Todo App

This is a legacy Expo SDK 32 React Native todo app. The active entry point opens the todo screen directly and stores todos locally on the device with React Native's bundled `AsyncStorage` API.

## Supported setup

- Use a Node/npm version that still works with Expo SDK 32 and the committed lockfile.
- Install dependencies with the lockfile rather than changing package versions:

```sh
npm install
```

Registry access for this project has previously timed out. If install fails while contacting the registry, retry with the existing `package-lock.json` and your npm cache; do not update dependency versions just to work around a transient registry issue.

## Run locally

```sh
npm start
npm run ios
npm run android
```

Open the project in an iOS simulator, Android emulator, or Expo client compatible with SDK 32.

## Persistence behavior

Todos are saved on the current device under a versioned AsyncStorage key. Saved data includes each todo's stable ID, text, and completion state. If the stored payload is missing, malformed, or from an unsupported version, the app safely starts with an empty list instead of crashing. If a read or write fails, the screen remains usable and shows a non-blocking storage warning.

## Checks

```sh
npm test
npm run build:check
```

`npm test` runs dependency-free model tests with Node's built-in `assert`. `npm run build:check` performs a non-interactive bundle/export check from Expo's AppEntry into an ignored local directory so bundling, JSX, import, and asset-resolution failures are caught before review.

## Manual acceptance workflow

1. Start the app and confirm the empty-state message is visible.
2. Submit whitespace-only input and confirm validation feedback appears and no todo is added.
3. Add a real todo and confirm it appears as active.
4. Toggle the todo complete, then toggle it incomplete again; confirm the control state, status text, and strikethrough update.
5. Delete the todo and confirm the empty state returns.
6. Add active and completed todos, reload or relaunch the app, and confirm the todos and completion states persist.
7. Delete all todos, relaunch again, and confirm the list remains empty.
