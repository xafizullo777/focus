package com.focusmate.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Process
import android.provider.Settings
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val appUrl = "https://focus-kappa-seven.vercel.app/?app=android"
    private val REQ_MIC_PERM = 2001

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = true

        webView.addJavascriptInterface(AndroidFocusBridge(), "AndroidFocus")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false
                if (url.startsWith("https://focus-kappa-seven.vercel.app")) {
                    return false
                }
                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    true
                } catch (_: Exception) {
                    false
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest?) {
                request?.grant(request.resources)
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (FocusGuardService.isLocked) {
                    Toast.makeText(
                        this@MainActivity,
                        "🔒 Vazifa 100% tugamaguncha chiqib bo'lmaydi!",
                        Toast.LENGTH_SHORT
                    ).show()
                } else if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    finish()
                }
            }
        })

        restoreSavedAllowedApps()
        webView.loadUrl(appUrl)
        handleIncomingIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(intent: Intent?) {
        if (intent == null) return
        val blockedPkg = intent.getStringExtra(FocusGuardService.EXTRA_BLOCKED_PKG)
        if (!blockedPkg.isNullOrBlank()) {
            val safePkg = JSONObject.quote(blockedPkg)
            webView.post {
                webView.evaluateJavascript(
                    "window.onNativeAppBlocked && window.onNativeAppBlocked($safePkg)",
                    null
                )
            }
        }
        if (intent.getBooleanExtra(FloatingDragonService.EXTRA_OPEN_VOICE, false)) {
            webView.postDelayed({
                webView.evaluateJavascript(
                    "window.startVoiceFromNative && window.startVoiceFromNative()",
                    null
                )
            }, 350L)
        }
        val novaAction = intent.getStringExtra(NovaWakeService.EXTRA_NOVA_ACTION)
        if (!novaAction.isNullOrBlank()) {
            val payload = intent.getStringExtra(NovaWakeService.EXTRA_NOVA_PAYLOAD) ?: ""
            val safeAction = JSONObject.quote(novaAction)
            val safePayload = JSONObject.quote(payload)
            webView.postDelayed({
                webView.evaluateJavascript(
                    "window.onNovaVoiceCommand && window.onNovaVoiceCommand($safeAction, $safePayload)",
                    null
                )
            }, 350L)
        }
        val novaQuery = intent.getStringExtra(NovaWakeService.EXTRA_NOVA_QUERY)
        if (!novaQuery.isNullOrBlank()) {
            val safeQuery = JSONObject.quote(novaQuery)
            webView.postDelayed({
                webView.evaluateJavascript(
                    "window.onNovaVoiceQuery && window.onNovaVoiceQuery($safeQuery)",
                    null
                )
            }, 400L)
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQ_MIC_PERM && grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            webView.post {
                webView.evaluateJavascript("window.onNativeMicGranted && window.onNativeMicGranted()", null)
            }
        }
    }

    private fun restoreSavedAllowedApps() {
        val prefs = getSharedPreferences("focusmate_native", Context.MODE_PRIVATE)
        val raw = prefs.getString("allowed_pkgs", "[]") ?: "[]"
        try {
            val arr = JSONArray(raw)
            val set = mutableSetOf<String>()
            for (i in 0 until arr.length()) {
                val pkg = arr.optString(i)
                if (pkg.isNotBlank()) set.add(pkg)
            }
            FocusGuardService.allowedPackages = set
        } catch (_: Exception) {
        }
    }

    private fun drawableToBase64(drawable: Drawable): String {
        val size = 72
        val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        drawable.setBounds(0, 0, size, size)
        drawable.draw(canvas)
        val out = ByteArrayOutputStream()
        bmp.compress(Bitmap.CompressFormat.PNG, 85, out)
        bmp.recycle()
        return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
    }

    inner class AndroidFocusBridge {

        @JavascriptInterface
        fun isNativeApp(): Boolean = true

        @JavascriptInterface
        fun getInstalledApps(): String {
            val pm = packageManager
            val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
                addCategory(Intent.CATEGORY_LAUNCHER)
            }
            val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.queryIntentActivities(mainIntent, PackageManager.ResolveInfoFlags.of(0))
            } else {
                @Suppress("DEPRECATION")
                pm.queryIntentActivities(mainIntent, 0)
            }

            val seen = mutableSetOf<String>()
            val items = mutableListOf<Triple<String, String, Drawable>>()

            for (ri in resolved) {
                val pkg = ri.activityInfo?.packageName ?: continue
                if (pkg == packageName || seen.contains(pkg)) continue
                seen.add(pkg)
                val label = ri.loadLabel(pm)?.toString() ?: pkg
                val icon = ri.loadIcon(pm)
                items.add(Triple(label, pkg, icon))
            }

            items.sortBy { it.first.lowercase() }

            val arr = JSONArray()
            for ((label, pkg, icon) in items) {
                val obj = JSONObject()
                obj.put("name", label)
                obj.put("pkg", pkg)
                obj.put("icon", drawableToBase64(icon))
                arr.put(obj)
            }
            return arr.toString()
        }

        @JavascriptInterface
        fun launchApp(pkg: String): Boolean {
            return try {
                val intent = packageManager.getLaunchIntentForPackage(pkg) ?: return false
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(intent)
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun setAllowedApps(jsonPkgs: String) {
            val prefs = getSharedPreferences("focusmate_native", Context.MODE_PRIVATE)
            prefs.edit().putString("allowed_pkgs", jsonPkgs).apply()
            try {
                val arr = JSONArray(jsonPkgs)
                val set = mutableSetOf<String>()
                for (i in 0 until arr.length()) {
                    val pkg = arr.optString(i)
                    if (pkg.isNotBlank()) set.add(pkg)
                }
                FocusGuardService.allowedPackages = set
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun setLockActive(active: Boolean, taskTitle: String) {
            FocusGuardService.isLocked = active
            FocusGuardService.currentTaskTitle = taskTitle.ifBlank { "Fokus rejimi" }
            val svcIntent = Intent(this@MainActivity, FocusGuardService::class.java)
            if (active) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(svcIntent)
                } else {
                    startService(svcIntent)
                }
            } else {
                stopService(svcIntent)
            }
        }

        @JavascriptInterface
        fun setFloatingDragon(enabled: Boolean, timerText: String, taskTitle: String): Boolean {
            if (enabled && !Settings.canDrawOverlays(this@MainActivity)) {
                requestOverlayPermission()
                return false
            }
            FloatingDragonService.timerText = timerText.ifBlank { "25:00" }
            FloatingDragonService.taskTitle = taskTitle.ifBlank { "Nova" }
            val svcIntent = Intent(this@MainActivity, FloatingDragonService::class.java)
            if (enabled) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(svcIntent)
                } else {
                    startService(svcIntent)
                }
            } else {
                stopService(svcIntent)
            }
            return true
        }

        @JavascriptInterface
        fun updateFloatingTimer(timerText: String, taskTitle: String) {
            FloatingDragonService.updateLiveLabel(timerText, taskTitle)
        }

        @JavascriptInterface
        fun isFloatingDragonActive(): Boolean = FloatingDragonService.isRunning

        @JavascriptInterface
        fun hasMicPermission(): Boolean {
            return ContextCompat.checkSelfPermission(
                this@MainActivity,
                Manifest.permission.RECORD_AUDIO
            ) == PackageManager.PERMISSION_GRANTED
        }

        @JavascriptInterface
        fun requestMicPermission() {
            val perms = mutableListOf(Manifest.permission.RECORD_AUDIO)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                perms.add(Manifest.permission.POST_NOTIFICATIONS)
            }
            ActivityCompat.requestPermissions(this@MainActivity, perms.toTypedArray(), REQ_MIC_PERM)
        }

        @JavascriptInterface
        fun setNovaWakeWord(enabled: Boolean): Boolean {
            if (enabled) {
                if (!hasMicPermission()) {
                    requestMicPermission()
                    return false
                }
                if (!Settings.canDrawOverlays(this@MainActivity)) {
                    requestOverlayPermission()
                    return false
                }
                val svcIntent = Intent(this@MainActivity, NovaWakeService::class.java)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(svcIntent)
                } else {
                    startService(svcIntent)
                }
                return true
            } else {
                stopService(Intent(this@MainActivity, NovaWakeService::class.java))
                return true
            }
        }

        @JavascriptInterface
        fun isNovaWakeWordActive(): Boolean = NovaWakeService.isRunning

        @JavascriptInterface
        fun triggerNovaNow(): Boolean {
            if (!hasMicPermission()) {
                requestMicPermission()
                return false
            }
            if (!Settings.canDrawOverlays(this@MainActivity)) {
                requestOverlayPermission()
                return false
            }
            NovaWakeService.triggerOverlayNow(this@MainActivity)
            return true
        }

                @JavascriptInterface
        fun isAccessibilityEnabled(): Boolean = NovaAccessibilityService.isConnected

        @JavascriptInterface
        fun requestAccessibilityPermission() {
            try {
                startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun hasUsagePermission(): Boolean {
            return try {
                val appOps = getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
                val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    appOps.unsafeCheckOpNoThrow(
                        AppOpsManager.OPSTR_GET_USAGE_STATS,
                        Process.myUid(),
                        packageName
                    )
                } else {
                    @Suppress("DEPRECATION")
                    appOps.checkOpNoThrow(
                        AppOpsManager.OPSTR_GET_USAGE_STATS,
                        Process.myUid(),
                        packageName
                    )
                }
                mode == AppOpsManager.MODE_ALLOWED
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun hasOverlayPermission(): Boolean {
            return Settings.canDrawOverlays(this@MainActivity)
        }

        @JavascriptInterface
        fun requestUsagePermission() {
            try {
                startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun requestOverlayPermission() {
            try {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                startActivity(intent)
            } catch (_: Exception) {
            }
        }
    }
}
