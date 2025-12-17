# TeamSync

## Prerequisites

- Node.js version 18 or higher
- Android Studio (for Android development)
- JDK 11 or newer
- A physical device or emulator

## Installation Steps

1. Clone the repository:

   ```bash
   git clone [repository-url]
   cd TeamSync
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Install pods (for iOS):
   ```bash
   cd ios && pod install && cd ..
   ```

## Running the Application

### Android

To run on Android device or emulator:

```bash
npx expo run:android
```

For development build:

```bash
npx expo run:android --variant development
```

For release build:

```bash
npx expo run:android --variant release
```

### iOS

To run on iOS simulator or device:

```bash
npx expo run:ios
```

## Troubleshooting

- If you encounter any issues with Node.js versions, ensure you have version 18 or higher:

  ```bash
  node -v
  ```

- For Android build issues, try cleaning the project:

  ```bash
  cd android && ./gradlew clean && cd ..
  ```

- For module resolution errors, try resetting the cache:
  ```bash
  npx expo start --clear
  ```
