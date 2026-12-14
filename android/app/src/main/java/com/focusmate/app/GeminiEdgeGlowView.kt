package com.focusmate.app

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.SweepGradient
import android.view.View
import android.view.animation.LinearInterpolator
import kotlin.math.cos
import kotlin.math.sin

/**
 * Full-screen non-blocking luminous edge glow modeled directly after
 * Android's Google Gemini assistant overlay.
 */
class GeminiEdgeGlowView(context: Context) : View(context) {

    private var phase = 0f
    private var voiceLevel = 0.25f
    private var targetVoiceLevel = 0.25f
    private var revealProgress = 0f

    private val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
    }
    private val outerGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
    }
    private val bottomAuraPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }
    private val edgeBarPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    private val geminiColors = intArrayOf(
        Color.parseColor("#4285F4"), // Google Blue
        Color.parseColor("#22D3EE"), // Luminous Cyan
        Color.parseColor("#9B72CB"), // Gemini Violet
        Color.parseColor("#D96570"), // Gemini Coral Pink
        Color.parseColor("#6366F1"), // Indigo
        Color.parseColor("#4285F4")  // Wrap smoothly
    )

    private val animator = ValueAnimator.ofFloat(0f, 360f).apply {
        duration = 3200L
        repeatCount = ValueAnimator.INFINITE
        interpolator = LinearInterpolator()
        addUpdateListener {
            phase = it.animatedValue as Float
            voiceLevel += (targetVoiceLevel - voiceLevel) * 0.18f
            if (revealProgress < 1f) {
                revealProgress = (revealProgress + 0.08f).coerceAtMost(1f)
            }
            invalidate()
        }
    }

    private val shaderMatrix = Matrix()
    private val rect = RectF()

    fun startGlow() {
        revealProgress = 0.15f
        if (!animator.isRunning) animator.start()
    }

    fun stopGlow() {
        animator.cancel()
    }

    fun setVoiceLevel(rmsDb: Float) {
        // Normalize Android SpeechRecognizer RMS (-2..12 dB) into 0.18..1.0
        targetVoiceLevel = ((rmsDb + 2f) / 12f).coerceIn(0.18f, 1.0f)
    }

    override fun onDetachedFromWindow() {
        super.onDetachedFromWindow()
        animator.cancel()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return

        val density = resources.displayMetrics.density
        val pulse = 0.85f + 0.35f * voiceLevel
        val alphaScale = revealProgress

        // 1. Bottom luminous Gemini aurora bloom (blue / violet / cyan)
        val rad = w * (0.68f + 0.22f * voiceLevel)
        val shiftX = sin(Math.toRadians(phase.toDouble())).toFloat() * w * 0.16f
        val leftX = w * 0.28f + shiftX
        val rightX = w * 0.72f - shiftX

        bottomAuraPaint.shader = RadialGradient(
            leftX, h, rad,
            intArrayOf(
                Color.argb((145 * alphaScale * pulse).toInt().coerceIn(0, 220), 66, 133, 244),
                Color.argb((85 * alphaScale * pulse).toInt().coerceIn(0, 170), 34, 211, 238),
                Color.TRANSPARENT
            ),
            floatArrayOf(0f, 0.45f, 1f),
            Shader.TileMode.CLAMP
        )
        canvas.drawRect(0f, h - rad, w, h, bottomAuraPaint)

        bottomAuraPaint.shader = RadialGradient(
            rightX, h, rad,
            intArrayOf(
                Color.argb((150 * alphaScale * pulse).toInt().coerceIn(0, 220), 155, 114, 203),
                Color.argb((90 * alphaScale * pulse).toInt().coerceIn(0, 170), 217, 101, 112),
                Color.TRANSPARENT
            ),
            floatArrayOf(0f, 0.45f, 1f),
            Shader.TileMode.CLAMP
        )
        canvas.drawRect(0f, h - rad, w, h, bottomAuraPaint)

        // 2. Rotating full-perimeter Gemini neon border glow (layered for smooth bloom)
        val sweep = SweepGradient(w / 2f, h / 2f, geminiColors, null)
        shaderMatrix.reset()
        shaderMatrix.setRotate(phase, w / 2f, h / 2f)
        sweep.setLocalMatrix(shaderMatrix)

        val cornerRadius = 32f * density

        // Soft wide outer halo along screen edges
        outerGlowPaint.shader = sweep
        outerGlowPaint.strokeWidth = (18f + 10f * voiceLevel) * density
        outerGlowPaint.alpha = (75 * alphaScale).toInt().coerceIn(0, 130)
        rect.set(0f, 0f, w, h)
        canvas.drawRoundRect(rect, cornerRadius, cornerRadius, outerGlowPaint)

        // Mid luminous edge
        outerGlowPaint.strokeWidth = (9f + 4f * voiceLevel) * density
        outerGlowPaint.alpha = (155 * alphaScale).toInt().coerceIn(0, 210)
        canvas.drawRoundRect(rect, cornerRadius, cornerRadius, outerGlowPaint)

        // Crisp inner bright edge line
        borderPaint.shader = sweep
        borderPaint.strokeWidth = 3.2f * density
        borderPaint.alpha = (235 * alphaScale).toInt().coerceIn(0, 255)
        rect.set(1.5f * density, 1.5f * density, w - 1.5f * density, h - 1.5f * density)
        canvas.drawRoundRect(rect, cornerRadius, cornerRadius, borderPaint)

        // 3. Signature Gemini bottom light strip
        val stripHeight = (5f + 3f * voiceLevel) * density
        val offset = cos(Math.toRadians(phase.toDouble())).toFloat() * w * 0.25f
        edgeBarPaint.shader = LinearGradient(
            -w * 0.25f + offset, h, w * 1.25f + offset, h,
            geminiColors,
            null,
            Shader.TileMode.MIRROR
        )
        edgeBarPaint.alpha = (245 * alphaScale).toInt().coerceIn(0, 255)
        canvas.drawRect(0f, h - stripHeight, w, h, edgeBarPaint)
    }
}

/**
 * Animated 4-point Gemini / Nova sparkle star icon.
 */
class GeminiSparkleView(context: Context) : View(context) {

    private var angle = 0f
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }
    private val path = Path()
    private val colors = intArrayOf(
        Color.parseColor("#22D3EE"),
        Color.parseColor("#4285F4"),
        Color.parseColor("#9B72CB"),
        Color.parseColor("#D96570"),
        Color.parseColor("#22D3EE")
    )

    private val animator = ValueAnimator.ofFloat(0f, 360f).apply {
        duration = 2800L
        repeatCount = ValueAnimator.INFINITE
        interpolator = LinearInterpolator()
        addUpdateListener {
            angle = it.animatedValue as Float
            invalidate()
        }
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        animator.start()
    }

    override fun onDetachedFromWindow() {
        super.onDetachedFromWindow()
        animator.cancel()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return

        val cx = w / 2f
        val cy = h / 2f
        val r = (minOf(w, h) * 0.44f) * (0.94f + 0.08f * sin(Math.toRadians(angle * 2.0)).toFloat())

        path.reset()
        path.moveTo(cx, cy - r)
        path.quadTo(cx, cy, cx + r, cy)
        path.quadTo(cx, cy, cx, cy + r)
        path.quadTo(cx, cy, cx - r, cy)
        path.quadTo(cx, cy, cx, cy - r)
        path.close()

        val rad = Math.toRadians(angle.toDouble())
        val dx = (cos(rad) * r).toFloat()
        val dy = (sin(rad) * r).toFloat()
        paint.shader = LinearGradient(
            cx - dx, cy - dy, cx + dx, cy + dy,
            colors, null, Shader.TileMode.CLAMP
        )

        canvas.save()
        canvas.rotate(sin(rad).toFloat() * 14f, cx, cy)
        canvas.drawPath(path, paint)
        canvas.restore()
    }
}
