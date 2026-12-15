package com.focusmate.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.Settings
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.DecelerateInterpolator
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat
import org.json.JSONObject
import org.vosk.Model
import org.vosk.Recognizer
import org.vosk.android.SpeechService
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Executors

/**
 * Always-on offline "Nova" wake-word service (v1.9.1).
 * Uses full Vosk small-en-us recognizer + Uzbek-accent phonetic wake matching
 * ("nova", "noah", "nora", "nava", "no va", "know a", "hey over", "ok over")
 * paired with an authentic Gemini-style edge glow + rising bottom sheet overlay.
 */
class NovaWakeService : Service(), org.vosk.android.RecognitionListener {

    companion object {
        const val CHANNEL_ID = "focusmate_nova_wake"
        const val NOTIF_ID = 109
        const val ACTION_TRIGGER_NOW = "com.focusmate.app.ACTION_NOVA_TRIGGER"
        const val EXTRA_NOVA_ACTION = "nova_action"
        const val EXTRA_NOVA_PAYLOAD = "nova_payload"
        const val EXTRA_NOVA_QUERY = "nova_query"

        @Volatile
        var isRunning: Boolean = false

        @Volatile
        var isModelReady: Boolean = false

        fun triggerOverlayNow(context: Context) {
            val i = Intent(context, NovaWakeService::class.java).apply {
                action = ACTION_TRIGGER_NOW
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(i)
            } else {
                context.startService(i)
            }
        }
    }

    private val mainHandler = Handler(Looper.getMainLooper())
    private val ioExecutor = Executors.newSingleThreadExecutor()

    private var voskModel: Model? = null
    private var speechService: SpeechService? = null
    private var commandRecognizer: SpeechRecognizer? = null

    private var windowManager: WindowManager? = null
    private var glowOverlayView: GeminiEdgeGlowView? = null
    private var sheetOverlayView: View? = null
    private var statusTextView: TextView? = null
    private var transcriptTextView: TextView? = null

    @Volatile
    private var isOverlayActive = false
    private var lastTriggerMs = 0L

    // Phonetic variants that Vosk small-en-us hears when Uzbek/English speakers say "Nova" / "Hey Nova"
    private val wakePatterns = listOf(
        "nova",
        "noah",
        "nora",
        "nava",
        "no va",
        "know a",
        "know the",
        "hey over",
        "ok over",
        "hi over"
    )

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        isRunning = true
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        createNotificationChannel()
        val notif = buildNotification("⏳ Nova modeli tayyorlanmoqda...")
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE)
        } else {
            startForeground(NOTIF_ID, notif)
        }
        initVoskModelAsync()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_TRIGGER_NOW) {
            mainHandler.post { activateGeminiOverlay() }
        }
        return START_STICKY
    }

    override fun onDestroy() {
        isRunning = false
        isModelReady = false
        stopVoskListening()
        mainHandler.post {
            stopCommandRecognizer()
            removeGeminiOverlay()
        }
        try {
            voskModel?.close()
        } catch (_: Exception) {
        }
        voskModel = null
        ioExecutor.shutdownNow()
        super.onDestroy()
    }

    private fun initVoskModelAsync() {
        ioExecutor.execute {
            try {
                val targetDir = File(filesDir, "vosk-model")
                val marker = File(targetDir, ".ready_v191")
                if (!marker.exists()) {
                    targetDir.deleteRecursively()
                    copyAssetFolder("vosk-model", targetDir)
                    marker.writeText("ok")
                }
                val loadedModel = Model(targetDir.absolutePath)
                voskModel = loadedModel
                isModelReady = true
                mainHandler.post {
                    if (isRunning && !isOverlayActive) {
                        startVoskListening()
                    }
                }
            } catch (e: Exception) {
                isModelReady = false
                updateNotification("Model xatosi: ${e.message?.take(48) ?: "noma'lum"}")
            }
        }
    }

    private fun copyAssetFolder(assetPath: String, outDir: File) {
        val entries = assets.list(assetPath) ?: return
        if (entries.isEmpty()) {
            outDir.parentFile?.mkdirs()
            assets.open(assetPath).use { input ->
                FileOutputStream(outDir).use { output ->
                    input.copyTo(output)
                }
            }
        } else {
            outDir.mkdirs()
            for (entry in entries) {
                copyAssetFolder("$assetPath/$entry", File(outDir, entry))
            }
        }
    }

    private fun startVoskListening() {
        val model = voskModel ?: return
        stopVoskListening()
        try {
            // Unrestricted small-en-us recognizer (no [unk] drops!)
            val recognizer = Recognizer(model, 16000.0f)
            val svc = SpeechService(recognizer, 16000.0f)
            speechService = svc
            svc.startListening(this)
            updateNotification("🎙️ Nova tinglamoqda — 'Nova' deng (yoki bosing)")
        } catch (e: Exception) {
            updateNotification("Mikrofon xatosi: ${e.message?.take(48) ?: "band"}")
        }
    }

    private fun stopVoskListening() {
        try {
            speechService?.stop()
            speechService?.shutdown()
        } catch (_: Exception) {
        }
        speechService = null
    }

    // --- Vosk RecognitionListener callbacks ---
    override fun onPartialResult(hypothesis: String?) {
        checkWakeWord(hypothesis)
    }

    override fun onResult(hypothesis: String?) {
        checkWakeWord(hypothesis)
    }

    override fun onFinalResult(hypothesis: String?) {
        checkWakeWord(hypothesis)
    }

    override fun onError(exception: Exception?) {
        updateNotification("Qayta ulanmoqda: ${exception?.message?.take(36) ?: ""}")
        if (isRunning && !isOverlayActive) {
            mainHandler.postDelayed({ if (isRunning && !isOverlayActive) startVoskListening() }, 1500L)
        }
    }

    override fun onTimeout() {
        if (isRunning && !isOverlayActive) {
            startVoskListening()
        }
    }

    private fun extractVoskText(jsonStr: String?): String {
        if (jsonStr.isNullOrBlank()) return ""
        return try {
            val obj = JSONObject(jsonStr)
            (obj.optString("partial", "").ifBlank { obj.optString("text", "") }).lowercase().trim()
        } catch (_: Exception) {
            jsonStr.lowercase()
        }
    }

    private fun checkWakeWord(jsonStr: String?) {
        if (jsonStr.isNullOrBlank() || isOverlayActive) return
        val heard = extractVoskText(jsonStr)
        if (heard.isBlank()) return

        val matched = wakePatterns.any { p -> heard.contains(p) }
        if (!matched) return

        val now = System.currentTimeMillis()
        if (now - lastTriggerMs < 2500L) return
        lastTriggerMs = now

        mainHandler.post { activateGeminiOverlay() }
    }

    // --- Gemini-Style Overlay & Command Listening ---
    private fun activateGeminiOverlay() {
        if (isOverlayActive) return
        if (!Settings.canDrawOverlays(this)) {
            updateNotification("⚠️ 'Ustidan chiqish' ruxsatini yoqing!")
            return
        }
        isOverlayActive = true

        // 1. Free microphone from Vosk immediately
        stopVoskListening()

        // 2. Gemini haptic pulse + futuristic rising chime
        playGeminiFeedback()

        // 3. Render full-screen Gemini aurora edge glow + bottom glass sheet
        showGeminiOverlay()

        // 4. Start live command speech recognition (delay 180ms so audio focus settles cleanly)
        mainHandler.postDelayed({
            if (isOverlayActive) startCommandRecognition()
        }, 180L)
    }

    private fun playGeminiFeedback() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                vm.defaultVibrator.vibrate(VibrationEffect.createOneShot(45L, 190))
            } else {
                @Suppress("DEPRECATION")
                val v = getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    v.vibrate(VibrationEffect.createOneShot(45L, 190))
                } else {
                    @Suppress("DEPRECATION")
                    v.vibrate(45L)
                }
            }
        } catch (_: Exception) {
        }

        try {
            val tg = ToneGenerator(AudioManager.STREAM_NOTIFICATION, 65)
            tg.startTone(ToneGenerator.TONE_PROP_BEEP2, 140)
            mainHandler.postDelayed({ try { tg.release() } catch (_: Exception) {} }, 250L)
        } catch (_: Exception) {
        }
    }

    private fun showGeminiOverlay() {
        removeGeminiOverlay()
        val wm = windowManager ?: return
        val dp = resources.displayMetrics.density
        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        // Layer 1: Full-screen non-touchable Gemini Luminous Edge Glow
        val glow = GeminiEdgeGlowView(this)
        val glowParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        )
        glowOverlayView = glow
        try {
            wm.addView(glow, glowParams)
            glow.startGlow()
        } catch (_: Exception) {
        }

        // Layer 2: Rising Gemini Frosted Glass Bottom Sheet
        val outerWrap = FrameLayout(this).apply {
            setPadding((14 * dp).toInt(), (8 * dp).toInt(), (14 * dp).toInt(), (22 * dp).toInt())
        }

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((18 * dp).toInt(), (16 * dp).toInt(), (18 * dp).toInt(), (16 * dp).toInt())
            background = GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                intArrayOf(
                    Color.parseColor("#F20F1221"),
                    Color.parseColor("#F515192E"),
                    Color.parseColor("#F2111326")
                )
            ).apply {
                cornerRadius = 28f * dp
                setStroke((1.5f * dp).toInt(), Color.parseColor("#886366F1"))
            }
            elevation = 20f * dp
        }

        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }

        val sparkle = GeminiSparkleView(this).apply {
            layoutParams = LinearLayout.LayoutParams((28 * dp).toInt(), (28 * dp).toInt()).apply {
                marginEnd = (10 * dp).toInt()
            }
        }

        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }

        val titleTv = TextView(this).apply {
            text = "Nova"
            setTextColor(Color.WHITE)
            textSize = 15f
            typeface = Typeface.DEFAULT_BOLD
        }

        val statusTv = TextView(this).apply {
            text = "Tinglamoqda... Buyruq ayting"
            setTextColor(Color.parseColor("#93C5FD"))
            textSize = 11.5f
        }
        statusTextView = statusTv

        titleCol.addView(titleTv)
        titleCol.addView(statusTv)

        val closeBtn = TextView(this).apply {
            text = "✕"
            setTextColor(Color.parseColor("#94A3B8"))
            textSize = 16f
            gravity = Gravity.CENTER
            layoutParams = LinearLayout.LayoutParams((32 * dp).toInt(), (32 * dp).toInt())
            setOnClickListener { dismissAndResumeWakeWord() }
        }

        header.addView(sparkle)
        header.addView(titleCol)
        header.addView(closeBtn)

        val transcriptTv = TextView(this).apply {
            text = "\"Enter Telegram\" yoki \"25 minut taymer\"..."
            setTextColor(Color.parseColor("#E2E8F0"))
            textSize = 16.5f
            typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
            setPadding((4 * dp).toInt(), (12 * dp).toInt(), (4 * dp).toInt(), (4 * dp).toInt())
            maxLines = 3
        }
        transcriptTextView = transcriptTv

        card.addView(header)
        card.addView(transcriptTv)
        outerWrap.addView(card)

        card.translationY = 140f * dp
        card.alpha = 0f
        card.animate()
            .translationY(0f)
            .alpha(1f)
            .setDuration(260L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        val sheetParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
        }

        sheetOverlayView = outerWrap
        try {
            wm.addView(outerWrap, sheetParams)
        } catch (_: Exception) {
        }
    }

    private fun startCommandRecognition() {
        stopCommandRecognizer()
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            statusTextView?.text = "Ovozli tanish xizmati topilmadi"
            mainHandler.postDelayed({ dismissAndResumeWakeWord() }, 1400L)
            return
        }

        val sr = SpeechRecognizer.createSpeechRecognizer(this)
        commandRecognizer = sr

        val timeoutRunnable = Runnable {
            if (isOverlayActive) dismissAndResumeWakeWord()
        }
        mainHandler.postDelayed(timeoutRunnable, 8500L)

        sr.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {
                statusTextView?.text = "🎙️ Gapiring..."
            }

            override fun onBeginningOfSpeech() {
                statusTextView?.text = "✨ Eshitmoqdaman..."
            }

            override fun onRmsChanged(rmsdB: Float) {
                glowOverlayView?.setVoiceLevel(rmsdB)
            }

            override fun onBufferReceived(buffer: ByteArray?) {}

            override fun onEndOfSpeech() {
                statusTextView?.text = "⚡ Bajarilmoqda..."
                glowOverlayView?.setVoiceLevel(3f)
            }

            override fun onError(error: Int) {
                mainHandler.removeCallbacks(timeoutRunnable)
                statusTextView?.text = "Eshitilmadi, qayta 'Nova' deng"
                mainHandler.postDelayed({ dismissAndResumeWakeWord() }, 1000L)
            }

            override fun onResults(results: Bundle?) {
                mainHandler.removeCallbacks(timeoutRunnable)
                val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                val spoken = matches?.firstOrNull()?.trim().orEmpty()
                if (spoken.isBlank()) {
                    dismissAndResumeWakeWord()
                    return
                }
                transcriptTextView?.text = "“$spoken”"
                val outcome = NovaCommandRouter.execute(this@NovaWakeService, spoken)
                statusTextView?.text = outcome
                statusTextView?.setTextColor(Color.parseColor("#6EE7B7"))
                mainHandler.postDelayed({ dismissAndResumeWakeWord() }, 1150L)
            }

            override fun onPartialResults(partialResults: Bundle?) {
                val partial = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                if (!partial.isNullOrBlank()) {
                    transcriptTextView?.text = partial
                }
            }

            override fun onEvent(eventType: Int, params: Bundle?) {}
        })

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
            putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1200L)
        }
        try {
            sr.startListening(intent)
        } catch (_: Exception) {
            dismissAndResumeWakeWord()
        }
    }

    private fun stopCommandRecognizer() {
        try {
            commandRecognizer?.stopListening()
            commandRecognizer?.cancel()
            commandRecognizer?.destroy()
        } catch (_: Exception) {
        }
        commandRecognizer = null
    }

    private fun dismissAndResumeWakeWord() {
        stopCommandRecognizer()
        removeGeminiOverlay()
        isOverlayActive = false
        if (isRunning && isModelReady) {
            mainHandler.postDelayed({
                if (isRunning && !isOverlayActive) startVoskListening()
            }, 350L)
        }
    }

    private fun removeGeminiOverlay() {
        val wm = windowManager ?: return
        glowOverlayView?.let {
            it.stopGlow()
            try { wm.removeView(it) } catch (_: Exception) {}
        }
        sheetOverlayView?.let {
            try { wm.removeView(it) } catch (_: Exception) {}
        }
        glowOverlayView = null
        sheetOverlayView = null
        statusTextView = null
        transcriptTextView = null
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Nova Ovozli Yordamchi",
                NotificationManager.IMPORTANCE_LOW
            )
            val nm = getSystemService(NotificationManager::class.java)
            nm?.createNotificationChannel(channel)
        }
    }

    private fun updateNotification(text: String) {
        val nm = getSystemService(NotificationManager::class.java)
        nm?.notify(NOTIF_ID, buildNotification(text))
    }

    private fun buildNotification(text: String): Notification {
        // Tapping the notification triggers the Gemini-style Nova overlay immediately!
        val triggerIntent = Intent(this, NovaWakeService::class.java).apply {
            action = ACTION_TRIGGER_NOW
        }
        val pi = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            PendingIntent.getForegroundService(
                this, 1, triggerIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        } else {
            PendingIntent.getService(
                this, 1, triggerIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("✨ Nova (Ovozli chaqiruv)")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentIntent(pi)
            .setOngoing(true)
            .build()
    }
}
