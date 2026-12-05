# React Native Vision Camera
-keep class com.mrousavy.camera.** { *; }
-dontwarn com.mrousavy.camera.**

# Notifee
-keep class com.notifee.** { *; }
-dontwarn com.notifee.**

# Reanimated
-keep class com.swmansion.reanimated.** { *; }
-dontwarn com.swmansion.reanimated.**

# React Navigation
-keep class com.facebook.react.bridge.NativeModule { *; }
-keep class com.facebook.react.bridge.ReactContextBaseJavaModule { *; }
-keep class com.facebook.react.bridge.ReactMethod { *; }
-keep class com.facebook.react.uimanager.annotations.ReactProp { *; }
-keep class com.facebook.react.uimanager.annotations.ReactPropGroup { *; }
-keep class com.facebook.react.uimanager.ViewManager { *; }

# OkHttp
-keepattributes Signature
-keepattributes *Annotation*
-keep class okhttp3.** { *; }
-keep interface okhttp3.** { *; }
-dontwarn okhttp3.**
