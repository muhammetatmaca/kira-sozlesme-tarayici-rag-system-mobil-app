
# Optimization & Obfuscation
-optimizationpasses 5
-allowaccessmodification
-repackageclasses 'com.virelon.kiraai.obf'
-overloadaggressively

# Strip Android 15 Deprecated Window APIs & Cutout APIs
-assumenosideeffects class android.view.Window {
    public void setStatusBarColor(int);
    public int getStatusBarColor();
    public void setNavigationBarColor(int);
    public int getNavigationBarColor();
}
-assumenosideeffects class android.view.WindowManager$LayoutParams {
    public int layoutInDisplayCutoutMode;
}
-assumenosideeffects class android.util.Log {
    public static *** d(...);
    public static *** v(...);
    public static *** i(...);
}

# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt

# React Native & Hermes
-keep class com.facebook.react.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.fresco.** { *; }
-keep class com.facebook.imagepipeline.** { *; }
-keep class com.facebook.drawee.** { *; }
-keep class com.facebook.soloader.** { *; }
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

-keepattributes *Annotation*
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes EnclosingMethod

# Expo Modules
-keep class expo.modules.** { *; }

# Reanimated & Gesture Handler & Screens
-keep class com.swmansion.reanimated.** { *; }
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.swmansion.rnscreens.** { *; }

# WatermelonDB
-keep class com.nozbe.watermelondb.** { *; }

# Community libraries
-keep class com.reactnativecommunity.asyncstorage.** { *; }
-keep class com.reactnativecommunity.netinfo.** { *; }
-keep class com.horcrux.svg.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }
