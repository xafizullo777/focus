package com.focusmate.app

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.animation.AccelerateDecelerateInterpolator
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat
import kotlin.math.abs

class FloatingDragonService : Service() {

    companion object {
        const val CHANNEL_ID = "focusmate_dragon_float"
        const val NOTIF_ID = 1043
        const val EXTRA_OPEN_VOICE = "extra_open_voice"

        @Volatile
        var isRunning: Boolean = false

        @Volatile
        var timerText: String = "25:00"

        @Volatile
        var taskTitle: String = "Liquid Core • Tayyor"

        private var instance: FloatingDragonService? = null

        fun updateLiveLabel(newTimer: String, newTitle: String) {
            timerText = newTimer
            taskTitle = newTitle
            instance?.refreshTexts()
        }
    }

    private lateinit var windowManager: WindowManager
    private var rootView: LinearLayout? = null
    private var menuPanel: LinearLayout? = null
    private var timerBadge: TextView? = null
    private var menuTitleView: TextView? = null
    private var menuTimerView: TextView? = null
    private var dragonImg: ImageView? = null
    private var floatAnim: ObjectAnimator? = null
    private var layoutParams: WindowManager.LayoutParams? = null
    private var menuOpen = false

    private fun dp(v: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!Settings.canDrawOverlays(this)) {
            stopSelf()
            return START_NOT_STICKY
        }

        instance = this
        isRunning = true
        createNotificationChannel()

        val openIntent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
        val piFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
        val pi = PendingIntent.getActivity(this, 1, openIntent, piFlags)

        val notif = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("🔮 Liquid Core Suzmoqda")
            .setContentText("Ustiga bossangiz Gemini Live mini-oynasi ochiladi")
            .setSmallIcon(R.drawable.ic_launcher)
            .setOngoing(true)
            .setContentIntent(pi)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        } else {
            startForeground(NOTIF_ID, notif)
        }

        if (rootView == null) {
            setupFloatingOverlay()
        } else {
            refreshTexts()
        }

        return START_STICKY
    }

    private fun setupFloatingOverlay() {
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.END
            x = dp(12)
            y = dp(160)
        }
        layoutParams = params

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.END
        }

        // Bubble + glowing aura ring
        val bubbleWrap = FrameLayout(this).apply {
            layoutParams = LinearLayout.LayoutParams(dp(74), dp(74))
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#CC1A1530"))
                setStroke(dp(2), Color.parseColor("#B48BFF"))
            }
            elevation = dp(10).toFloat()
            setPadding(dp(4), dp(4), dp(4), dp(4))
        }

        val img = ImageView(this).apply {
            setImageResource(R.drawable.dragon_bubble)
            scaleType = ImageView.ScaleType.FIT_CENTER
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }
        dragonImg = img
        bubbleWrap.addView(img)

        // Small live timer pill underneath dragon
        val tBadge = TextView(this).apply {
            text = timerText
            setTextColor(Color.parseColor("#FFE4BD"))
            textSize = 10f
            setPadding(dp(7), dp(2), dp(7), dp(2))
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                cornerRadius = dp(99).toFloat()
                setColor(Color.parseColor("#DD141026"))
                setStroke(dp(1), Color.parseColor("#88FFB86B"))
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = dp(3)
                gravity = Gravity.CENTER_HORIZONTAL
            }
        }
        timerBadge = tBadge

        // Gemini Live-style expandable mini glass panel
        val panel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = GradientDrawable().apply {
                cornerRadius = dp(18).toFloat()
                setColor(Color.parseColor("#EC18142C"))
                setStroke(dp(1), Color.parseColor("#55A78BFA"))
            }
            elevation = dp(12).toFloat()
            layoutParams = LinearLayout.LayoutParams(dp(210), LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                topMargin = dp(6)
            }
        }

        val mTitle = TextView(this).apply {
            text = "✨ $taskTitle"
            setTextColor(Color.WHITE)
            textSize = 12f
            maxLines = 2
        }
        menuTitleView = mTitle

        val mTimer = TextView(this).apply {
            text = "⏱ $timerText"
            setTextColor(Color.parseColor("#FFB86B"))
            textSize = 15f
            setPadding(0, dp(2), 0, dp(8))
        }
        menuTimerView = mTimer

        val btnVoice = makePillButton("🎤 Gemini Live (Ovoz)", "#7857E8") {
            toggleMenu(false)
            val i = Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                putExtra(EXTRA_OPEN_VOICE, true)
            }
            startActivity(i)
        }

        val btnOpen = makePillButton("⚡ FocusMate'ga qaytish", "#2A2444") {
            toggleMenu(false)
            val i = Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            }
            startActivity(i)
        }

        val btnClose = makePillButton("✕ Suzishni yopish", "#3B1D2A") {
            stopSelf()
        }

        panel.addView(mTitle)
        panel.addView(mTimer)
        panel.addView(btnVoice)
        panel.addView(btnOpen)
        panel.addView(btnClose)
        menuPanel = panel

        container.addView(bubbleWrap)
        container.addView(tBadge)
        container.addView(panel)

        // Smooth continuous hover animation on dragon sprite
        floatAnim = ObjectAnimator.ofFloat(img, "translationY", -dp(3).toFloat(), dp(3).toFloat()).apply {
            duration = 1400L
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            interpolator = AccelerateDecelerateInterpolator()
            start()
        }

        // Drag + Tap handling
        var initX = 0
        var initY = 0
        var touchX = 0f
        var touchY = 0f
        var moved = false

        bubbleWrap.setOnTouchListener { _, ev ->
            when (ev.action) {
                MotionEvent.ACTION_DOWN -> {
                    initX = params.x
                    initY = params.y
                    touchX = ev.rawX
                    touchY = ev.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (touchX - ev.rawX).toInt()
                    val dy = (ev.rawY - touchY).toInt()
                    if (abs(dx) > dp(6) || abs(dy) > dp(6)) moved = true
                    params.x = initX + dx
                    params.y = initY + dy
                    try { windowManager.updateViewLayout(container, params) } catch (_: Exception) {}
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) {
                        // Playful spin-bounce when tapped!
                        img.animate().rotationBy(360f).scaleX(1.15f).scaleY(1.15f).setDuration(320)
                            .withEndAction {
                                img.animate().scaleX(1f).scaleY(1f).setDuration(180).start()
                            }.start()
                        toggleMenu(!menuOpen)
                    }
                    true
                }
                else -> false
            }
        }

        rootView = container
        try {
            windowManager.addView(container, params)
        } catch (_: Exception) {
            stopSelf()
        }
    }

    private fun makePillButton(label: String, bgHex: String, onClick: () -> Unit): TextView {
        return TextView(this).apply {
            text = label
            setTextColor(Color.WHITE)
            textSize = 12f
            gravity = Gravity.CENTER
            setPadding(dp(10), dp(8), dp(10), dp(8))
            background = GradientDrawable().apply {
                cornerRadius = dp(12).toFloat()
                setColor(Color.parseColor(bgHex))
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                bottomMargin = dp(6)
            }
            setOnClickListener { onClick() }
        }
    }

    private fun toggleMenu(show: Boolean) {
        menuOpen = show
        menuPanel?.visibility = if (show) View.VISIBLE else View.GONE
    }

    private fun refreshTexts() {
        rootView?.post {
            timerBadge?.text = timerText
            menuTimerView?.text = "⏱ $timerText"
            menuTitleView?.text = "✨ $taskTitle"
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Liquid Core Suzuvchi Kompanion",
                NotificationManager.IMPORTANCE_LOW
            )
            val mgr = getSystemService(NotificationManager::class.java)
            mgr?.createNotificationChannel(channel)
        }
    }

    override fun onDestroy() {
        isRunning = false
        instance = null
        floatAnim?.cancel()
        rootView?.let {
            try { windowManager.removeView(it) } catch (_: Exception) {}
        }
        rootView = null
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
