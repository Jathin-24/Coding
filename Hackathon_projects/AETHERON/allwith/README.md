# AllWithMe - Smart Luggage Reminder

AllWithMe is a premium React Native application designed to help travelers never leave their luggage behind. It uses background geofencing to alert you when you are approaching your destination, prompting you to verify your belongings against a visual inventory you captured at the start of your journey.

## ✨ Features

- **Visual Inventory**: Capture photos of all your bags before you start.
- **Smart Tracking**: Continuous background monitoring of your location.
- **Proximity Alerts**: High-priority notifications when within 500m of your stop.
- **Privacy First**: All data and photos stay on your device.
- **Premium UI**: Sleek dark mode design with smooth animations.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Android Studio & Android SDK
- Java Development Kit (JDK 17)

### Installation

1.  **Clone/Extract** the project to your local machine.
2.  Open a terminal in the project root and run:
    ```bash
    npm install
    ```
3.  **Permissions**: Ensure you grant "Allow all the time" location permissions on your Android device for background tracking to work.

### Running the App

To start the development server:
```bash
npm start
```

To run on a connected Android device/emulator:
```bash
npm run android
```

## 📦 Building for Production (Play Store)

1.  **Generate a Signing Key**:
    ```bash
    keytool -genkeypair -v -storetype PKCS12 -keystore my-upload-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
    ```
    Place the `.keystore` file in the `android/app` folder.

2.  **Configure Gradle**: Update `android/app/build.gradle` with your keystore credentials.

3.  **Build the Bundle**:
    ```bash
    cd android
    ./gradlew bundleRelease
    ```
    The `.aab` file will be located in `android/app/build/outputs/bundle/release/app-release.aab`.

## 🛠 Tech Stack

- **Framework**: React Native (CLI)
- **Navigation**: React Navigation
- **Camera**: React Native Vision Camera
- **Location**: React Native Get Location & Background Actions
- **Notifications**: Notifee
- **Icons**: Lucide React Native
- **Animations**: React Native Reanimated
