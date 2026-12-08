export interface AndroidSourceFile {
  path: string;
  category:
    | 'راهنما و تنظیمات Gradle'
    | 'منابع و مانیفست'
    | 'تم و تایپوگرافی'
    | 'لایه Domain و Util'
    | 'لایه Data و Room'
    | 'سرویس پس‌زمینه و اعلان‌ها'
    | 'لایه Presentation (Compose)';
  language: 'kotlin' | 'xml' | 'markdown' | 'gradle';
  description: string;
  content: string;
}

export const ANDROID_CORE_FILES: AndroidSourceFile[] = [
  {
    path: 'README.md',
    category: 'راهنما و تنظیمات Gradle',
    language: 'markdown',
    description: 'راهنمای کامل فارسی نصب، ساختار معماری Clean Architecture و افزودن فونت وزیرمتن',
    content: `# Pingo — اپلیکیشن بومی اندروید Ping و مدیریت شبکه

**Pingo** یک اپلیکیشن کامل، فارسی، راست‌به‌چپ (RTL) و مدرن برای ارسال Ping، تحلیل نوسان (Jitter)، مشاهده تاریخچه با تقویم شمسی و پایش وضعیت شبکه در اندروید است.

---

## ✨ امکانات کلیدی
- **صفحه اصلی Ping:** ورودی IP/دامنه با اعتبارسنجی لحظه‌ای IPv4/IPv6، تنظیمات پیشرفته (تعداد بسته‌ها ۱ تا ۱۰۰، اندازه بسته ۳۲ تا ۶۵۵۰۰ بایت، فاصله ۰.۲ تا ۵ ثانیه، تایم‌اوت ۱ تا ۳۰ ثانیه)، نمایش زنده بسته‌ها با کد رنگی و نمودار Sparkline.
- **آمار و تاریخچه (Room Database):** ذخیره خودکار تست‌ها با تاریخ شمسی، جستجو و فیلتر پیشرفته، حذف تکی/کلی، نمودار روند میزبان‌ها و مقایسه دو میزبان.
- **خلاصه شبکه (Network Summary):** تشخیص خودکار Wi-Fi / Mobile / Ethernet، نمایش SSID، IPv4/IPv6، Gateway، DNS و قدرت سیگنال با \`NetworkCallback\`.
- **اجرای پس‌زمینه و اعلان‌ها:** \`PingForegroundService\` همراه با اعلان پایدار و دکمه «توقف» مستقیم، اعلان اتمام تست و هشدار اتلاف بالای ۵۰٪ یا قطع شبکه.
- **طراحی Material 3 و Dynamic Color:** تم روشن/تاریک، رنگ اصلی فیروزه‌ای \`#00BFA5\`، فونت وزیرمتن (Vazirmatn) و اعداد فارسی در سراسر اپلیکیشن.

---

## 🏗 ساختار پروژه (\`com.pingo.app\`)
\`\`\`
com.pingo.app
├── data/
│   ├── local/        (Room: PingEntities, PingDao, PingoDatabase, SettingsDataStore)
│   ├── network/      (NetworkInfoProvider)
│   └── repository/   (PingRepositoryImpl)
├── domain/
│   ├── model/        (PingModels)
│   └── usecase/      (ExecutePingUseCase)
├── presentation/
│   ├── ping/         (PingScreen, PingViewModel)
│   ├── history/      (HistoryScreen, HistoryViewModel)
│   ├── network/      (NetworkScreen, NetworkViewModel)
│   └── components/   (PingoComponents, SparklineCanvas)
├── service/          (PingForegroundService)
├── notification/     (NotificationHelper)
├── ui/theme/         (Color, Type با Vazirmatn, Theme با RTL)
└── util/             (PersianUtils: اعداد فارسی، تاریخ شمسی، اعتبارسنجی IP)
\`\`\`

---

## 🔤 راهنمای افزودن فونت وزیرمتن (Vazirmatn — مجوز OFL)
1. آخرین نسخه رسمی فونت وزیرمتن را از مخزن رسمی دانلود کنید:
   \`https://github.com/rastikerdar/vazirmatn/releases\`
2. پوشه \`app/src/main/res/font/\` را در پروژه ایجاد کنید.
3. فایل‌های زیر را (با نام حروف کوچک و بدون خط تیره) در آن کپی کنید:
   - \`vazirmatn_regular.ttf\` (وزن 400)
   - \`vazirmatn_medium.ttf\` (وزن 500)
   - \`vazirmatn_bold.ttf\` (وزن 700)
4. فایل \`ui/theme/Type.kt\` به‌طور خودکار این فونت‌ها را به کل \`MaterialTheme.typography\` متصل می‌کند.

---

## 🚀 راه‌اندازی و اجرا در Android Studio
1. پروژه را در **Android Studio Hedgehog (2023.1.1)** یا جدیدتر باز کنید.
2. مطمئن شوید **JDK 17** و **Android SDK 34** نصب شده است.
3. پس از افزودن فایل‌های فونت در \`res/font/\`، دکمه **Sync Project with Gradle Files** را بزنید.
4. روی دستگاه واقعی یا Emulator با اندروید ۸.۰ (API 26) به بالا اجرا کنید.
`,
  },
  {
    path: 'settings.gradle.kts',
    category: 'راهنما و تنظیمات Gradle',
    language: 'gradle',
    description: 'تنظیمات مخازن و نام پروژه Gradle',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "Pingo"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    category: 'راهنما و تنظیمات Gradle',
    language: 'gradle',
    description: 'فایل Gradle سطح ریشه پروژه (Android Gradle Plugin, Kotlin, KSP)',
    content: `// فایل پیکربندی سطح ریشه پروژه Pingo
plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.20" apply false
    id("com.google.devtools.ksp") version "2.0.20-1.0.25" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    category: 'راهنما و تنظیمات Gradle',
    language: 'gradle',
    description: 'تنظیمات ماژول app با Jetpack Compose Material 3، Room، DataStore و WorkManager',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.pingo.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.pingo.app"
        minSdk = 26 // Android 8.0
        targetSdk = 34 // Android 14
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.09.00")
    implementation(composeBom)

    // Jetpack Compose & Material 3
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.5")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.5")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.5")
    implementation("androidx.activity:activity-compose:1.9.2")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Kotlin Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    // Room Database (ذخیره تاریخچه Ping)
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // DataStore Preferences (ذخیره تنظیمات آخرین Ping و تم)
    implementation("androidx.datastore:datastore-preferences:1.1.1")

    // WorkManager (پایش و زمان‌بندی پس‌زمینه)
    implementation("androidx.work:work-runtime-ktx:2.9.1")

    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    category: 'منابع و مانیفست',
    language: 'xml',
    description: 'مانیفست اندروید شامل تمام مجوزها، supportsRtl=true و سرویس پس‌زمینه',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- مجوزهای مورد نیاز برای Ping، بررسی وضعیت شبکه و اعلان‌ها -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- سرویس پس‌زمینه اجرای Ping -->
        <service
            android:name=".service.PingForegroundService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="dataSync" />
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    category: 'منابع و مانیفست',
    language: 'xml',
    description: 'فایل کامل رشته‌های فارسی (strings.xml) برای تمام بخش‌های اپلیکیشن',
    content: `<resources>
    <string name="app_name">Pingo</string>

    <!-- ناوبری پایین -->
    <string name="nav_ping">Ping</string>
    <string name="nav_history">تاریخچه</string>
    <string name="nav_network">شبکه</string>

    <!-- صفحه اصلی Ping -->
    <string name="ping_input_placeholder">آدرس IP یا دامنه را وارد کنید</string>
    <string name="ping_start">شروع Ping</string>
    <string name="ping_stop">توقف</string>
    <string name="advanced_settings">تنظیمات پیشرفته</string>
    <string name="packet_count">تعداد بسته‌ها</string>
    <string name="packet_size">اندازه بسته (بایت)</string>
    <string name="packet_interval">فاصله بین بسته‌ها (ثانیه)</string>
    <string name="packet_timeout">تایم‌اوت (ثانیه)</string>
    <string name="run_in_background">اجرا در پس‌زمینه</string>
    <string name="show_in_status_bar">نمایش در نوار وضعیت</string>

    <!-- آمار خلاصه -->
    <string name="summary_title">آمار خلاصه</string>
    <string name="stat_avg">میانگین زمان پاسخ</string>
    <string name="stat_min">کمترین</string>
    <string name="stat_max">بیشترین</string>
    <string name="stat_sent">ارسال‌شده</string>
    <string name="stat_received">دریافت‌شده</string>
    <string name="stat_lost">از دست رفته</string>
    <string name="stat_loss_percent">اتلاف بسته</string>
    <string name="stat_jitter">نوسان (Jitter)</string>

    <!-- تاریخچه و آمار میزبان -->
    <string name="tab_history">تاریخچه</string>
    <string name="tab_host_stats">آمار میزبان</string>
    <string name="search_history_hint">جستجو بر اساس آدرس میزبان…</string>
    <string name="clear_all_history">پاک کردن کل تاریخچه</string>
    <string name="compare_hosts">مقایسه دو میزبان</string>

    <!-- خلاصه شبکه -->
    <string name="network_summary">خلاصه شبکه</string>
    <string name="network_refresh">بروزرسانی</string>
    <string name="network_connected">متصل</string>
    <string name="network_disconnected">قطع</string>
    <string name="network_limited">محدود</string>

    <!-- اعلان‌ها -->
    <string name="notif_channel_ongoing">اجرای Ping در پس‌زمینه</string>
    <string name="notif_channel_complete">پایان تست Ping</string>
    <string name="notif_channel_alerts">هشدارهای شبکه</string>
    <string name="notif_running_title">Pingo در حال اجراست</string>
    <string name="notif_running_body">Ping به %1$s — میانگین: %2$s میلی‌ثانیه</string>
    <string name="notif_complete_title">Ping کامل شد</string>
    <string name="notif_complete_body">Ping کامل شد — %1$s موفق از %2$s</string>
    <string name="notif_alert_loss_title">هشدار اتلاف بسته بالا</string>
    <string name="notif_alert_loss_body">بیش از ۵۰٪ بسته‌های ارسالی به %1$s از دست رفت.</string>
    <string name="notif_alert_offline_title">قطع اتصال شبکه</string>
    <string name="notif_alert_offline_body">اتصال اینترنت دستگاه قطع شده است.</string>

    <!-- خطاها و دسترسی‌پذیری -->
    <string name="error_invalid_host">فرمت آدرس IP یا نام دامنه نامعتبر است.</string>
    <string name="error_dns">نام دامنه توسط سرور DNS شناسایی نشد.</string>
    <string name="error_no_network">اتصال به شبکه برقرار نیست.</string>
    <string name="cd_settings">تنظیمات</string>
    <string name="cd_history">تاریخچه</string>
    <string name="cd_delete">حذف مورد</string>
    <string name="cd_refresh">بروزرسانی اطلاعات شبکه</string>
</resources>
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/ui/theme/Color.kt',
    category: 'تم و تایپوگرافی',
    language: 'kotlin',
    description: 'پالت رنگی Material 3 با رنگ اصلی آبی-سبز #00BFA5 و رنگ‌های وضعیت تاخیر',
    content: `package com.pingo.app.ui.theme

import androidx.compose.ui.graphics.Color

// رنگ اصلی Pingo (آبی-سبز مدرن)
val PingoTeal = Color(0xFF00BFA5)
val PingoTealDark = Color(0xFF00897B)
val PingoTealLight = Color(0xFF5DF2D6)

// سطوح تم روشن
val LightBackground = Color(0xFFF6F9FA)
val LightSurface = Color(0xFFFFFFFF)
val LightOnSurface = Color(0xFF0F172A)
val LightOutline = Color(0xFFE2E8F0)

// سطوح تم تاریک
val DarkBackground = Color(0xFF0B1215)
val DarkSurface = Color(0xFF131C22)
val DarkOnSurface = Color(0xFFF1F5F9)
val DarkOutline = Color(0xFF1E2D36)

// رنگ‌های معنایی کیفیت پاسخ (همیشه همراه با برچسب متنی)
val LatencyFast = Color(0xFF10B981)   // سبز: سریع (< 60ms)
val LatencyMedium = Color(0xFFF59E0B) // زرد/کهربایی: متوسط (60-150ms)
val LatencySlow = Color(0xFFEF4444)   // قرمز: کند / تایم‌اوت (> 150ms)
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/ui/theme/Type.kt',
    category: 'تم و تایپوگرافی',
    language: 'kotlin',
    description: 'تنظیم تایپوگرافی کامل اپلیکیشن با فونت رسمی وزیرمتن (Regular, Medium, Bold)',
    content: `package com.pingo.app.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.pingo.app.R

/**
 * فونت رسمی وزیرمتن (Vazirmatn - OFL)
 * فایل‌ها باید در مسیر res/font قرار گیرند:
 * vazirmatn_regular.ttf, vazirmatn_medium.ttf, vazirmatn_bold.ttf
 */
val VazirmatnFontFamily = FontFamily(
    Font(R.font.vazirmatn_regular, FontWeight.Normal),
    Font(R.font.vazirmatn_medium, FontWeight.Medium),
    Font(R.font.vazirmatn_bold, FontWeight.Bold)
)

val PingoTypography = Typography(
    headlineSmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 32.sp
    ),
    titleMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 24.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 24.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 20.sp
    ),
    labelLarge = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelSmall = TextStyle(
        fontFamily = VazirmatnFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 16.sp
    )
)
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/ui/theme/Theme.kt',
    category: 'تم و تایپوگرافی',
    language: 'kotlin',
    description: 'تم Material 3 با پشتیبانی از Dynamic Color (اندروید ۱۲+)، تم تاریک/روشن و چیدمان اجباری RTL',
    content: `package com.pingo.app.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection

private val DarkColors = darkColorScheme(
    primary = PingoTeal,
    onPrimary = Color.White,
    secondary = PingoTealLight,
    background = DarkBackground,
    surface = DarkSurface,
    onBackground = DarkOnSurface,
    onSurface = DarkOnSurface,
    outline = DarkOutline
)

private val LightColors = lightColorScheme(
    primary = PingoTeal,
    onPrimary = Color.White,
    secondary = PingoTealDark,
    background = LightBackground,
    surface = LightSurface,
    onBackground = LightOnSurface,
    onSurface = LightOnSurface,
    outline = LightOutline
)

@Composable
fun PingoTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColors
        else -> LightColors
    }

    // اعمال چیدمان کامل راست‌به‌چپ (RTL) در تمام صفحات Compose
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = PingoTypography,
            content = content
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/util/PersianUtils.kt',
    category: 'لایه Domain و Util',
    language: 'kotlin',
    description: 'تبدیل اعداد به فارسی، تبدیل تاریخ به تقویم شمسی، اعتبارسنجی IPv4/IPv6/دامنه و محاسبه Jitter',
    content: `package com.pingo.app.util

import android.util.Patterns
import java.net.Inet6Address
import java.net.InetAddress
import java.util.Calendar
import java.util.Locale
import kotlin.math.abs

object PersianUtils {
    private val persianDigits = charArrayOf('۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹')

    /**
     * تبدیل تمام ارقام لاتین متن به ارقام فارسی (۰۱۲۳۴۵۶۷۸۹)
     */
    fun toPersianDigits(input: String): String {
        val sb = StringBuilder(input.length)
        for (ch in input) {
            if (ch in '0'..'9') {
                sb.append(persianDigits[ch - '0'])
            } else {
                sb.append(ch)
            }
        }
        return sb.toString()
    }

    fun formatMs(ms: Double?): String {
        if (ms == null) return "—"
        val formatted = String.format(Locale.US, "%.1f", ms)
        return "\${toPersianDigits(formatted)} ms"
    }

    /**
     * اعتبارسنجی دقیق IPv4، IPv6 و نام دامنه (جلوگیری از کاراکترهای نامعتبر)
     */
    fun isValidHost(raw: String): Boolean {
        val host = raw.trim()
        if (host.isEmpty() || host.length > 253 || host.contains(" ") || host.startsWith("-")) {
            return false
        }
        if (Patterns.IP_ADDRESS.matcher(host).matches()) return true
        if (Patterns.DOMAIN_NAME.matcher(host).matches()) return true
        // بررسی آدرس IPv6
        return host.contains(":") && runCatching {
            InetAddress.getByName(host) is Inet6Address
        }.getOrDefault(false)
    }

    /**
     * محاسبه Jitter (میانگین اختلاف قدرمطلق بین بسته‌های متوالی موفق)
     */
    fun calculateJitter(rtts: List<Double>): Double? {
        if (rtts.size < 2) return if (rtts.size == 1) 0.0 else null
        var sum = 0.0
        for (i in 1 until rtts.size) {
            sum += abs(rtts[i] - rtts[i - 1])
        }
        return sum / (rtts.size - 1)
    }

    /**
     * تبدیل تاریخ میلادی (epochMillis) به تاریخ و ساعت شمسی (جلالی)
     */
    fun toJalaliDateTime(epochMillis: Long): String {
        val cal = Calendar.getInstance().apply { timeInMillis = epochMillis }
        val (jy, jm, jd) = gregorianToJalali(
            cal.get(Calendar.YEAR),
            cal.get(Calendar.MONTH) + 1,
            cal.get(Calendar.DAY_OF_MONTH)
        )
        val months = arrayOf(
            "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
            "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
        )
        val hour = String.format(Locale.US, "%02d", cal.get(Calendar.HOUR_OF_DAY))
        val minute = String.format(Locale.US, "%02d", cal.get(Calendar.MINUTE))
        return toPersianDigits("$jd \${months[jm - 1]} $jy · $hour:$minute")
    }

    private fun gregorianToJalali(gy: Int, gm: Int, gd: Int): Triple<Int, Int, Int> {
        val gDaysInMonth = intArrayOf(0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334)
        var gy2 = if (gm > 2) gy + 1 else gy
        var days = 355666 + (365 * gy) + ((gy2 + 3) / 4) - ((gy2 + 99) / 100) + ((gy2 + 399) / 400) + gd + gDaysInMonth[gm - 1]
        var jy = -1595 + (33 * (days / 12053))
        days %= 12053
        jy += 4 * (days / 1461)
        days %= 1461
        if (days > 365) {
            jy += (days - 1) / 365
            days = (days - 1) % 365
        }
        val jm = if (days < 186) 1 + (days / 31) else 7 + ((days - 186) / 30)
        val jd = 1 + if (days < 186) (days % 31) else ((days - 186) % 30)
        return Triple(jy, jm, jd)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/domain/model/PingModels.kt',
    category: 'لایه Domain و Util',
    language: 'kotlin',
    description: 'مدل‌های دامنه (Config, PacketResult, Summary, NetworkSummary)',
    content: `package com.pingo.app.domain.model

data class PingConfig(
    val host: String = "8.8.8.8",
    val packetCount: Int = 4,          // ۱ تا ۱۰۰
    val packetSize: Int = 56,          // ۳۲ تا ۶۵۵۰۰ بایت
    val intervalSec: Float = 1.0f,     // ۰.۲ تا ۵ ثانیه
    val timeoutSec: Int = 5,           // ۱ تا ۳۰ ثانیه
    val runInBackground: Boolean = true,
    val showInStatusBar: Boolean = true
)

data class PingPacketResult(
    val sequence: Int,
    val host: String,
    val resolvedIp: String?,
    val timeMs: Double?,
    val ttl: Int?,
    val isSuccess: Boolean,
    val errorMessage: String? = null,
    val timestamp: Long = System.currentTimeMillis()
)

data class PingSummary(
    val sent: Int = 0,
    val received: Int = 0,
    val lost: Int = 0,
    val lossPercent: Float = 0f,
    val minMs: Double? = null,
    val maxMs: Double? = null,
    val avgMs: Double? = null,
    val jitterMs: Double? = null
)

enum class NetworkType(val labelFa: String) {
    WIFI("Wi-Fi"),
    MOBILE("داده همراه"),
    ETHERNET("Ethernet"),
    NONE("بدون اتصال")
}

data class NetworkSummary(
    val type: NetworkType = NetworkType.NONE,
    val ssid: String? = null,
    val connectionStatus: String = "قطع",
    val ipv4: String = "نامشخص",
    val ipv6: String = "غیرفعال",
    val gateway: String = "نامشخص",
    val dnsServers: List<String> = emptyList(),
    val signalStrengthPercent: Int? = null,
    val signalDbm: Int? = null
)
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/domain/usecase/ExecutePingUseCase.kt',
    category: 'لایه Domain و Util',
    language: 'kotlin',
    description: 'موتور اجرای Ping در Dispatchers.IO با Flow، پشتیبانی IPv4/IPv6 و لغو لحظه‌ای Coroutine',
    content: `package com.pingo.app.domain.usecase

import com.pingo.app.domain.model.PingConfig
import com.pingo.app.domain.model.PingPacketResult
import com.pingo.app.util.PersianUtils
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.isActive
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.Inet6Address
import java.net.InetAddress
import java.net.UnknownHostException

/**
 * اجرای Ping به‌صورت جریان زنده (Flow) روی Dispatchers.IO
 * با قابلیت لغو آنی (Coroutine Cancellation) و fallback به InetAddress.isReachable
 */
class ExecutePingUseCase {

    private val timeRegex = Regex("""time[=<]\s*([\d.]+)\s*ms""", RegexOption.IGNORE_CASE)
    private val ttlRegex = Regex("""ttl[=:]\s*(\d+)""", RegexOption.IGNORE_CASE)

    operator fun invoke(config: PingConfig): Flow<PingPacketResult> = flow {
        val cleanHost = config.host.trim()
        require(PersianUtils.isValidHost(cleanHost)) {
            "فرمت آدرس IP یا نام دامنه نامعتبر است."
        }

        // حل DNS پیش از شروع ارسال بسته‌ها
        val address = try {
            InetAddress.getByName(cleanHost)
        } catch (e: UnknownHostException) {
            emit(
                PingPacketResult(
                    sequence = 1,
                    host = cleanHost,
                    resolvedIp = null,
                    timeMs = null,
                    ttl = null,
                    isSuccess = false,
                    errorMessage = "نام دامنه توسط سرور DNS شناسایی نشد."
                )
            )
            return@flow
        }

        val resolvedIp = address.hostAddress ?: cleanHost
        val isIpv6 = address is Inet6Address
        val safePacketSize = config.packetSize.coerceIn(32, 65500)
        val safeTimeout = config.timeoutSec.coerceIn(1, 30)

        for (seq in 1..config.packetCount.coerceIn(1, 100)) {
            if (!currentCoroutineContext().isActive) break

            val result = executeSinglePing(
                sequence = seq,
                host = cleanHost,
                resolvedIp = resolvedIp,
                isIpv6 = isIpv6,
                packetSize = safePacketSize,
                timeoutSec = safeTimeout,
                address = address
            )
            emit(result)

            if (seq < config.packetCount && currentCoroutineContext().isActive) {
                delay((config.intervalSec * 1000L).toLong().coerceIn(200L, 5000L))
            }
        }
    }.flowOn(Dispatchers.IO)

    private fun executeSinglePing(
        sequence: Int,
        host: String,
        resolvedIp: String,
        isIpv6: Boolean,
        packetSize: Int,
        timeoutSec: Int,
        address: InetAddress
    ): PingPacketResult {
        val pingBinary = if (isIpv6) "/system/bin/ping6" else "/system/bin/ping"
        val args = listOf(
            pingBinary,
            "-c", "1",
            "-W", timeoutSec.toString(),
            "-s", packetSize.coerceAtMost(1472).toString(),
            resolvedIp
        )

        var process: Process? = null
        return try {
            val startNanos = System.nanoTime()
            // استفاده از ProcessBuilder بدون Shell جهت جلوگیری کامل از تزریق فرمان
            process = ProcessBuilder(args)
                .redirectErrorStream(true)
                .start()

            val output = BufferedReader(InputStreamReader(process.inputStream)).use { it.readText() }
            val exitCode = process.waitFor()
            val elapsedMs = (System.nanoTime() - startNanos) / 1_000_000.0

            if (exitCode == 0) {
                val parsedTime = timeRegex.find(output)?.groupValues?.get(1)?.toDoubleOrNull() ?: elapsedMs
                val parsedTtl = ttlRegex.find(output)?.groupValues?.get(1)?.toIntOrNull()
                PingPacketResult(
                    sequence = sequence,
                    host = host,
                    resolvedIp = resolvedIp,
                    timeMs = parsedTime,
                    ttl = parsedTtl,
                    isSuccess = true
                )
            } else {
                PingPacketResult(
                    sequence = sequence,
                    host = host,
                    resolvedIp = resolvedIp,
                    timeMs = null,
                    ttl = null,
                    isSuccess = false,
                    errorMessage = "زمان انتظار پاسخ به پایان رسید (تایم‌اوت)"
                )
            }
        } catch (_: Exception) {
            // روش جایگزین در دستگاه‌هایی که دسترسی به ping سیستمی محدود است
            val startNanos = System.nanoTime()
            val reachable = runCatching { address.isReachable(timeoutSec * 1000) }.getOrDefault(false)
            val elapsedMs = (System.nanoTime() - startNanos) / 1_000_000.0
            PingPacketResult(
                sequence = sequence,
                host = host,
                resolvedIp = resolvedIp,
                timeMs = if (reachable) elapsedMs else null,
                ttl = if (reachable) 64 else null,
                isSuccess = reachable,
                errorMessage = if (reachable) null else "میزبان در دسترس نیست"
            )
        } finally {
            process?.destroy()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/data/local/PingEntities.kt',
    category: 'لایه Data و Room',
    language: 'kotlin',
    description: 'موجودیت‌های Room برای ذخیره جلسات و جزئیات بسته‌های Ping',
    content: `package com.pingo.app.data.local

import androidx.room.Embedded
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey
import androidx.room.Relation

@Entity(tableName = "ping_sessions")
data class PingSessionEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val host: String,
    val resolvedIp: String?,
    val startedAt: Long,
    val completedAt: Long,
    val sentCount: Int,
    val receivedCount: Int,
    val lostCount: Int,
    val lossPercent: Float,
    val avgMs: Double?,
    val minMs: Double?,
    val maxMs: Double?,
    val jitterMs: Double?
)

@Entity(
    tableName = "ping_results",
    foreignKeys = [
        ForeignKey(
            entity = PingSessionEntity::class,
            parentColumns = ["id"],
            childColumns = ["sessionId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("sessionId")]
)
data class PingResultEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val sessionId: Long,
    val sequence: Int,
    val timeMs: Double?,
    val ttl: Int?,
    val isSuccess: Boolean,
    val errorMessage: String?
)

data class PingSessionWithResults(
    @Embedded val session: PingSessionEntity,
    @Relation(parentColumn = "id", entityColumn = "sessionId")
    val results: List<PingResultEntity>
)
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/data/local/PingDao.kt',
    category: 'لایه Data و Room',
    language: 'kotlin',
    description: 'DAO دیتابیس Room برای کوئری‌های تاریخچه، جستجو، آمار میزبان و حذف',
    content: `package com.pingo.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import kotlinx.coroutines.flow.Flow

@Dao
interface PingDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSession(session: PingSessionEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertResults(results: List<PingResultEntity>)

    @Transaction
    suspend fun saveCompleteSession(
        session: PingSessionEntity,
        results: List<PingResultEntity>
    ): Long {
        val sessionId = insertSession(session)
        insertResults(results.map { it.copy(sessionId = sessionId) })
        return sessionId
    }

    @Transaction
    @Query("SELECT * FROM ping_sessions ORDER BY startedAt DESC")
    fun observeAllSessions(): Flow<List<PingSessionWithResults>>

    @Transaction
    @Query("SELECT * FROM ping_sessions WHERE host LIKE '%' || :query || '%' ORDER BY startedAt DESC")
    fun searchSessions(query: String): Flow<List<PingSessionWithResults>>

    @Query("SELECT * FROM ping_sessions WHERE host = :host ORDER BY startedAt ASC")
    fun observeHostTrend(host: String): Flow<List<PingSessionEntity>>

    @Query("DELETE FROM ping_sessions WHERE id = :sessionId")
    suspend fun deleteSession(sessionId: Long)

    @Query("DELETE FROM ping_sessions")
    suspend fun clearAllHistory()
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/data/local/PingoDatabase.kt',
    category: 'لایه Data و Room',
    language: 'kotlin',
    description: 'کلاس اصلی RoomDatabase با الگوی Singleton',
    content: `package com.pingo.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [PingSessionEntity::class, PingResultEntity::class],
    version = 1,
    exportSchema = false
)
abstract class PingoDatabase : RoomDatabase() {
    abstract fun pingDao(): PingDao

    companion object {
        @Volatile
        private var INSTANCE: PingoDatabase? = null

        fun getInstance(context: Context): PingoDatabase {
            return INSTANCE ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    PingoDatabase::class.java,
                    "pingo_database.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/data/local/SettingsDataStore.kt',
    category: 'لایه Data و Room',
    language: 'kotlin',
    description: 'ذخیره و بازیابی تنظیمات آخرین Ping و تم در DataStore Preferences',
    content: `package com.pingo.app.data.local

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.pingo.app.domain.model.PingConfig
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "pingo_preferences")

class SettingsDataStore(private val context: Context) {

    private object Keys {
        val LAST_HOST = stringPreferencesKey("last_host")
        val PACKET_COUNT = intPreferencesKey("packet_count")
        val PACKET_SIZE = intPreferencesKey("packet_size")
        val INTERVAL_SEC = floatPreferencesKey("interval_sec")
        val TIMEOUT_SEC = intPreferencesKey("timeout_sec")
        val RUN_IN_BG = booleanPreferencesKey("run_in_background")
        val SHOW_STATUS_BAR = booleanPreferencesKey("show_in_status_bar")
        val DARK_MODE = booleanPreferencesKey("dark_mode")
    }

    val lastPingConfig: Flow<PingConfig> = context.dataStore.data.map { prefs ->
        PingConfig(
            host = prefs[Keys.LAST_HOST] ?: "8.8.8.8",
            packetCount = prefs[Keys.PACKET_COUNT] ?: 4,
            packetSize = prefs[Keys.PACKET_SIZE] ?: 56,
            intervalSec = prefs[Keys.INTERVAL_SEC] ?: 1.0f,
            timeoutSec = prefs[Keys.TIMEOUT_SEC] ?: 5,
            runInBackground = prefs[Keys.RUN_IN_BG] ?: true,
            showInStatusBar = prefs[Keys.SHOW_STATUS_BAR] ?: true
        )
    }

    suspend fun savePingConfig(config: PingConfig) {
        context.dataStore.edit { prefs ->
            prefs[Keys.LAST_HOST] = config.host
            prefs[Keys.PACKET_COUNT] = config.packetCount
            prefs[Keys.PACKET_SIZE] = config.packetSize
            prefs[Keys.INTERVAL_SEC] = config.intervalSec
            prefs[Keys.TIMEOUT_SEC] = config.timeoutSec
            prefs[Keys.RUN_IN_BG] = config.runInBackground
            prefs[Keys.SHOW_STATUS_BAR] = config.showInStatusBar
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/data/network/NetworkInfoProvider.kt',
    category: 'لایه Data و Room',
    language: 'kotlin',
    description: 'ارائه‌دهنده زنده اطلاعات شبکه (Wi-Fi/Mobile/Ethernet, SSID, IPv4/IPv6, Gateway, DNS, سیگنال)',
    content: `package com.pingo.app.data.network

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.wifi.WifiManager
import com.pingo.app.domain.model.NetworkSummary
import com.pingo.app.domain.model.NetworkType
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import java.net.Inet4Address
import java.net.Inet6Address

/**
 * رصد زنده تغییرات شبکه با ConnectivityManager.NetworkCallback
 */
class NetworkInfoProvider(private val context: Context) {

    private val connectivityManager =
        context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager

    fun observeNetworkSummary(): Flow<NetworkSummary> = callbackFlow {
        trySend(getCurrentNetworkSummary())

        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                trySend(getCurrentNetworkSummary())
            }

            override fun onLost(network: Network) {
                trySend(getCurrentNetworkSummary())
            }

            override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) {
                trySend(getCurrentNetworkSummary())
            }
        }

        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()

        connectivityManager.registerNetworkCallback(request, callback)
        awaitClose { connectivityManager.unregisterNetworkCallback(callback) }
    }

    @Suppress("DEPRECATION")
    fun getCurrentNetworkSummary(): NetworkSummary {
        val activeNetwork = connectivityManager.activeNetwork
            ?: return NetworkSummary(type = NetworkType.NONE, connectionStatus = "قطع")

        val caps = connectivityManager.getNetworkCapabilities(activeNetwork)
            ?: return NetworkSummary(type = NetworkType.NONE, connectionStatus = "قطع")

        val type = when {
            caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> NetworkType.WIFI
            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> NetworkType.MOBILE
            caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> NetworkType.ETHERNET
            else -> NetworkType.NONE
        }

        val hasInternet = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        val status = when {
            hasInternet -> "متصل"
            type != NetworkType.NONE -> "محدود"
            else -> "قطع"
        }

        val linkProps = connectivityManager.getLinkProperties(activeNetwork)
        val ipv4 = linkProps?.linkAddresses
            ?.firstOrNull { it.address is Inet4Address }?.address?.hostAddress ?: "نامشخص"
        val ipv6 = linkProps?.linkAddresses
            ?.firstOrNull { it.address is Inet6Address && !it.address.isLinkLocalAddress }
            ?.address?.hostAddress ?: "غیرفعال"
        val gateway = linkProps?.routes
            ?.firstOrNull { it.isDefaultRoute && it.gateway != null }
            ?.gateway?.hostAddress ?: "نامشخص"
        val dnsList = linkProps?.dnsServers?.mapNotNull { it.hostAddress }.orEmpty()

        var ssid: String? = null
        var signalPercent: Int? = null
        var signalDbm: Int? = null

        if (type == NetworkType.WIFI) {
            val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
            val info = wifiManager.connectionInfo
            ssid = info?.ssid?.replace("\"", "")?.takeIf { it != "<unknown ssid>" }
            val rssi = info?.rssi ?: -100
            signalDbm = rssi
            signalPercent = WifiManager.calculateSignalLevel(rssi, 100)
        }

        return NetworkSummary(
            type = type,
            ssid = ssid,
            connectionStatus = status,
            ipv4 = ipv4,
            ipv6 = ipv6,
            gateway = gateway,
            dnsServers = dnsList,
            signalStrengthPercent = signalPercent,
            signalDbm = signalDbm
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/data/repository/PingRepositoryImpl.kt',
    category: 'لایه Data و Room',
    language: 'kotlin',
    description: 'پیاده‌سازی Repository Pattern متصل‌کننده UseCase، Room و DataStore',
    content: `package com.pingo.app.data.repository

import com.pingo.app.data.local.PingDao
import com.pingo.app.data.local.PingResultEntity
import com.pingo.app.data.local.PingSessionEntity
import com.pingo.app.data.local.PingSessionWithResults
import com.pingo.app.data.local.SettingsDataStore
import com.pingo.app.domain.model.PingConfig
import com.pingo.app.domain.model.PingPacketResult
import com.pingo.app.domain.model.PingSummary
import kotlinx.coroutines.flow.Flow

class PingRepositoryImpl(
    private val pingDao: PingDao,
    private val settingsDataStore: SettingsDataStore
) {
    val allSessions: Flow<List<PingSessionWithResults>> = pingDao.observeAllSessions()
    val lastConfig: Flow<PingConfig> = settingsDataStore.lastPingConfig

    fun searchSessions(query: String): Flow<List<PingSessionWithResults>> =
        if (query.isBlank()) allSessions else pingDao.searchSessions(query)

    suspend fun saveLastConfig(config: PingConfig) = settingsDataStore.savePingConfig(config)

    suspend fun persistSession(
        host: String,
        resolvedIp: String?,
        startedAt: Long,
        summary: PingSummary,
        packets: List<PingPacketResult>
    ): Long {
        val sessionEntity = PingSessionEntity(
            host = host,
            resolvedIp = resolvedIp,
            startedAt = startedAt,
            completedAt = System.currentTimeMillis(),
            sentCount = summary.sent,
            receivedCount = summary.received,
            lostCount = summary.lost,
            lossPercent = summary.lossPercent,
            avgMs = summary.avgMs,
            minMs = summary.minMs,
            maxMs = summary.maxMs,
            jitterMs = summary.jitterMs
        )
        val packetEntities = packets.map { pkt ->
            PingResultEntity(
                sessionId = 0,
                sequence = pkt.sequence,
                timeMs = pkt.timeMs,
                ttl = pkt.ttl,
                isSuccess = pkt.isSuccess,
                errorMessage = pkt.errorMessage
            )
        }
        return pingDao.saveCompleteSession(sessionEntity, packetEntities)
    }

    suspend fun deleteSession(sessionId: Long) = pingDao.deleteSession(sessionId)

    suspend fun clearAll() = pingDao.clearAllHistory()
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/notification/NotificationHelper.kt',
    category: 'سرویس پس‌زمینه و اعلان‌ها',
    language: 'kotlin',
    description: 'مدیریت کانال‌های اعلان مجزا (پایدار، پایان کار، هشدارها) با دکمه توقف مستقیم',
    content: `package com.pingo.app.notification

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import com.pingo.app.MainActivity
import com.pingo.app.R
import com.pingo.app.service.PingForegroundService
import com.pingo.app.util.PersianUtils

class NotificationHelper(private val context: Context) {

    companion object {
        const val CHANNEL_ONGOING = "pingo_ongoing_channel"
        const val CHANNEL_COMPLETE = "pingo_complete_channel"
        const val CHANNEL_ALERTS = "pingo_alerts_channel"

        const val NOTIF_ID_ONGOING = 1001
        const val NOTIF_ID_COMPLETE = 1002
        const val NOTIF_ID_ALERT = 1003
    }

    private val manager =
        context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    fun createChannels() {
        val ongoing = NotificationChannel(
            CHANNEL_ONGOING,
            context.getString(R.string.notif_channel_ongoing),
            NotificationManager.IMPORTANCE_LOW
        )
        val complete = NotificationChannel(
            CHANNEL_COMPLETE,
            context.getString(R.string.notif_channel_complete),
            NotificationManager.IMPORTANCE_DEFAULT
        )
        val alerts = NotificationChannel(
            CHANNEL_ALERTS,
            context.getString(R.string.notif_channel_alerts),
            NotificationManager.IMPORTANCE_HIGH
        )
        manager.createNotificationChannels(listOf(ongoing, complete, alerts))
    }

    /**
     * اعلان پایدار (Ongoing) هنگام اجرای Ping در پس‌زمینه با دکمه «توقف»
     */
    fun buildOngoingNotification(host: String, avgMs: Double?): Notification {
        val stopIntent = Intent(context, PingForegroundService::class.java).apply {
            action = PingForegroundService.ACTION_STOP
        }
        val stopPendingIntent = PendingIntent.getService(
            context, 0, stopIntent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val openIntent = Intent(context, MainActivity::class.java)
        val openPendingIntent = PendingIntent.getActivity(
            context, 1, openIntent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val avgText = avgMs?.let { PersianUtils.toPersianDigits(String.format("%.1f", it)) } ?: "—"
        return NotificationCompat.Builder(context, CHANNEL_ONGOING)
            .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
            .setContentTitle(context.getString(R.string.notif_running_title))
            .setContentText(context.getString(R.string.notif_running_body, host, avgText))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(openPendingIntent)
            .addAction(0, context.getString(R.string.ping_stop), stopPendingIntent)
            .build()
    }

    fun showCompletionNotification(received: Int, total: Int) {
        val openIntent = Intent(context, MainActivity::class.java)
        val openPendingIntent = PendingIntent.getActivity(
            context, 2, openIntent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_COMPLETE)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(context.getString(R.string.notif_complete_title))
            .setContentText(
                context.getString(
                    R.string.notif_complete_body,
                    PersianUtils.toPersianDigits(received.toString()),
                    PersianUtils.toPersianDigits(total.toString())
                )
            )
            .setAutoCancel(true)
            .setContentIntent(openPendingIntent)
            .build()
        manager.notify(NOTIF_ID_COMPLETE, notification)
    }

    fun showAlertNotification(title: String, body: String) {
        val notification = NotificationCompat.Builder(context, CHANNEL_ALERTS)
            .setSmallIcon(android.R.drawable.stat_notify_error)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .build()
        manager.notify(NOTIF_ID_ALERT, notification)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/service/PingForegroundService.kt',
    category: 'سرویس پس‌زمینه و اعلان‌ها',
    language: 'kotlin',
    description: 'سرویس Foreground برای اجرای پیوسته Ping در پس‌زمینه با پشتیبانی Android 14',
    content: `package com.pingo.app.service

import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import com.pingo.app.R
import com.pingo.app.domain.model.PingConfig
import com.pingo.app.domain.usecase.ExecutePingUseCase
import com.pingo.app.notification.NotificationHelper
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

class PingForegroundService : Service() {

    companion object {
        const val ACTION_START = "com.pingo.app.ACTION_START_PING"
        const val ACTION_STOP = "com.pingo.app.ACTION_STOP_PING"
        const val EXTRA_HOST = "extra_host"
        const val EXTRA_COUNT = "extra_count"
        const val EXTRA_SIZE = "extra_size"
    }

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var activeJob: Job? = null
    private lateinit var notificationHelper: NotificationHelper
    private val executePingUseCase = ExecutePingUseCase()

    override fun onCreate() {
        super.onCreate()
        notificationHelper = NotificationHelper(this).apply { createChannels() }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                activeJob?.cancel()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
            }
            ACTION_START -> {
                val host = intent.getStringExtra(EXTRA_HOST) ?: return START_NOT_STICKY
                val count = intent.getIntExtra(EXTRA_COUNT, 4)
                val size = intent.getIntExtra(EXTRA_SIZE, 56)

                val initialNotif = notificationHelper.buildOngoingNotification(host, null)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    startForeground(
                        NotificationHelper.NOTIF_ID_ONGOING,
                        initialNotif,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
                    )
                } else {
                    startForeground(NotificationHelper.NOTIF_ID_ONGOING, initialNotif)
                }

                startBackgroundPing(PingConfig(host = host, packetCount = count, packetSize = size))
            }
        }
        return START_NOT_STICKY
    }

    private fun startBackgroundPing(config: PingConfig) {
        activeJob?.cancel()
        activeJob = serviceScope.launch {
            val rtts = mutableListOf<Double>()
            var sent = 0

            executePingUseCase(config).collect { packet ->
                sent++
                if (packet.isSuccess && packet.timeMs != null) {
                    rtts.add(packet.timeMs)
                }
                val avg = if (rtts.isNotEmpty()) rtts.average() else null
                val updated = notificationHelper.buildOngoingNotification(config.host, avg)
                startForeground(NotificationHelper.NOTIF_ID_ONGOING, updated)
            }

            val lossPercent = if (sent > 0) ((sent - rtts.size) * 100f / sent) else 0f
            if (lossPercent > 50f) {
                notificationHelper.showAlertNotification(
                    getString(R.string.notif_alert_loss_title),
                    getString(R.string.notif_alert_loss_body, config.host)
                )
            }
            notificationHelper.showCompletionNotification(rtts.size, sent)
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
        }
    }

    override fun onDestroy() {
        serviceScope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
`,
  },
];
