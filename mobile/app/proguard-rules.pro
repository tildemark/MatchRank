# Keep Retrofit interfaces and Gson models
-keepattributes Signature, InnerClasses, EnclosingMethod
-keepattributes RuntimeVisibleAnnotations, RuntimeVisibleParameterAnnotations
-keep class com.matchrank.app.model.** { *; }
-keep interface com.matchrank.app.data.remote.** { *; }
-dontwarn retrofit2.**
-dontwarn okhttp3.**
-dontwarn okio.**
