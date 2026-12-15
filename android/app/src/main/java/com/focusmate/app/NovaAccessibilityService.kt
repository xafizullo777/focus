package com.focusmate.app

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.Intent
import android.graphics.Path
import android.graphics.Rect
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Toast

/**
 * Hands-free Android Accessibility Service for Nova (v2.0).
 * Supports automated Telegram messaging (find contact -> type -> send),
 * typing into any currently focused input field, scrolling, and system actions.
 */
class NovaAccessibilityService : AccessibilityService() {

    companion object {
        @Volatile
        var instance: NovaAccessibilityService? = null

        val isConnected: Boolean
            get() = instance != null
    }

    private enum class TgStep {
        IDLE, CLICK_SEARCH, TYPE_CONTACT, CLICK_CONTACT, TYPE_MESSAGE, CLICK_SEND
    }

    private val handler = Handler(Looper.getMainLooper())
    private var tgStep = TgStep.IDLE
    private var tgContact = ""
    private var tgMessage = ""
    private var tgStartedAt = 0L
    private var stepScheduled = false

    private val telegramPackages = listOf(
        "org.telegram.messenger",
        "org.thunderdog.challegram",
        "nekox.messenger",
        "org.telegram.plus"
    )

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onUnbind(intent: Intent?): Boolean {
        instance = null
        resetTelegramFlow()
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        instance = null
        resetTelegramFlow()
        super.onDestroy()
    }

    override fun onInterrupt() {
        resetTelegramFlow()
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (tgStep == TgStep.IDLE) return
        if (System.currentTimeMillis() - tgStartedAt > 18000L) {
            resetTelegramFlow()
            return
        }
        val pkg = event?.packageName?.toString() ?: return
        if (!pkg.contains("telegram", ignoreCase = true) && !pkg.contains("challegram", ignoreCase = true) && !pkg.contains("nekox", ignoreCase = true)) {
            return
        }
        scheduleNextStep(260L)
    }

    fun sendTelegramMessage(contactName: String, messageText: String): Boolean {
        val cleanContact = contactName.trim()
        val cleanMsg = messageText.trim()
        if (cleanContact.isBlank() || cleanMsg.isBlank()) return false

        val pm = packageManager
        val launchIntent = telegramPackages.firstNotNullOfOrNull { pm.getLaunchIntentForPackage(it) }
            ?: return false

        tgContact = cleanContact
        tgMessage = cleanMsg
        tgStartedAt = System.currentTimeMillis()
        tgStep = TgStep.CLICK_SEARCH
        stepScheduled = false

        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        startActivity(launchIntent)
        scheduleNextStep(950L)
        return true
    }

    fun typeIntoFocusedField(text: String): Boolean {
        val root = rootInActiveWindow ?: return false
        val focused = root.findFocus(AccessibilityNodeInfo.FOCUS_INPUT)
            ?: findFirstEditable(root)
            ?: return false
        val args = Bundle().apply {
            putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, text)
        }
        return focused.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, args)
    }

    fun performScroll(down: Boolean): Boolean {
        val dm = resources.displayMetrics
        val cx = dm.widthPixels * 0.5f
        val startY = if (down) dm.heightPixels * 0.72f else dm.heightPixels * 0.28f
        val endY = if (down) dm.heightPixels * 0.28f else dm.heightPixels * 0.72f
        val path = Path().apply {
            moveTo(cx, startY)
            lineTo(cx, endY)
        }
        val stroke = GestureDescription.StrokeDescription(path, 0L, 320L)
        return dispatchGesture(GestureDescription.Builder().addStroke(stroke).build(), null, null)
    }

    fun performBack(): Boolean = performGlobalAction(GLOBAL_ACTION_BACK)
    fun performHome(): Boolean = performGlobalAction(GLOBAL_ACTION_HOME)
    fun performNotifications(): Boolean = performGlobalAction(GLOBAL_ACTION_NOTIFICATIONS)

    fun performScreenshot(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            performGlobalAction(GLOBAL_ACTION_TAKE_SCREENSHOT)
        } else {
            false
        }
    }

    fun performLockScreen(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)
        } else {
            false
        }
    }

    private fun scheduleNextStep(delayMs: Long) {
        if (stepScheduled || tgStep == TgStep.IDLE) return
        stepScheduled = true
        handler.postDelayed({
            stepScheduled = false
            runTelegramStep()
        }, delayMs)
    }

    private fun resetTelegramFlow() {
        tgStep = TgStep.IDLE
        tgContact = ""
        tgMessage = ""
        stepScheduled = false
    }

    private fun runTelegramStep() {
        if (tgStep == TgStep.IDLE) return
        if (System.currentTimeMillis() - tgStartedAt > 18000L) {
            resetTelegramFlow()
            return
        }
        val root = rootInActiveWindow ?: run {
            scheduleNextStep(400L)
            return
        }

        when (tgStep) {
            TgStep.CLICK_SEARCH -> {
                // If search EditText is already open, jump straight to TYPE_CONTACT
                val existingEdit = findTopEditText(root)
                if (existingEdit != null) {
                    tgStep = TgStep.TYPE_CONTACT
                    scheduleNextStep(180L)
                    return
                }
                val searchBtn = findNodeByDescOrId(
                    root,
                    listOf("search", "qidir", "поиск"),
                    listOf("search")
                )
                if (searchBtn != null && clickNodeOrParent(searchBtn)) {
                    tgStep = TgStep.TYPE_CONTACT
                    scheduleNextStep(550L)
                } else {
                    scheduleNextStep(500L)
                }
            }

            TgStep.TYPE_CONTACT -> {
                val edit = findTopEditText(root) ?: findFirstEditable(root)
                if (edit != null) {
                    edit.performAction(AccessibilityNodeInfo.ACTION_FOCUS)
                    val args = Bundle().apply {
                        putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, tgContact)
                    }
                    edit.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, args)
                    tgStep = TgStep.CLICK_CONTACT
                    scheduleNextStep(1050L)
                } else {
                    scheduleNextStep(450L)
                }
            }

            TgStep.CLICK_CONTACT -> {
                val match = findContactResultNode(root, tgContact)
                if (match != null && clickNodeOrParent(match)) {
                    tgStep = TgStep.TYPE_MESSAGE
                    scheduleNextStep(850L)
                } else {
                    scheduleNextStep(550L)
                }
            }

            TgStep.TYPE_MESSAGE -> {
                val msgBox = findBottomEditText(root) ?: findFirstEditable(root)
                if (msgBox != null) {
                    msgBox.performAction(AccessibilityNodeInfo.ACTION_FOCUS)
                    val args = Bundle().apply {
                        putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, tgMessage)
                    }
                    msgBox.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, args)
                    tgStep = TgStep.CLICK_SEND
                    scheduleNextStep(450L)
                } else {
                    scheduleNextStep(450L)
                }
            }

            TgStep.CLICK_SEND -> {
                val sendBtn = findNodeByDescOrId(
                    root,
                    listOf("send", "yubor", "отправ"),
                    listOf("send")
                )
                if (sendBtn != null && clickNodeOrParent(sendBtn)) {
                    val sentName = tgContact
                    resetTelegramFlow()
                    handler.post {
                        Toast.makeText(
                            this,
                            "✅ Nova: $sentName ga xabar yuborildi!",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                } else {
                    scheduleNextStep(450L)
                }
            }

            TgStep.IDLE -> {}
        }
    }

    private fun clickNodeOrParent(node: AccessibilityNodeInfo): Boolean {
        var cur: AccessibilityNodeInfo? = node
        var depth = 0
        while (cur != null && depth < 5) {
            if (cur.isClickable) {
                return cur.performAction(AccessibilityNodeInfo.ACTION_CLICK)
            }
            cur = cur.parent
            depth++
        }
        return node.performAction(AccessibilityNodeInfo.ACTION_CLICK)
    }

    private fun findNodeByDescOrId(
        root: AccessibilityNodeInfo,
        descKeywords: List<String>,
        idKeywords: List<String>
    ): AccessibilityNodeInfo? {
        val stack = ArrayDeque<AccessibilityNodeInfo>()
        stack.add(root)
        while (stack.isNotEmpty()) {
            val n = stack.removeFirst()
            val desc = n.contentDescription?.toString()?.lowercase().orEmpty()
            val vid = n.viewIdResourceName?.lowercase().orEmpty()
            if (descKeywords.any { desc.contains(it) } || idKeywords.any { vid.contains(it) }) {
                if (n.isVisibleToUser) return n
            }
            for (i in 0 until n.childCount) {
                n.getChild(i)?.let { stack.add(it) }
            }
        }
        return null
    }

    private fun findFirstEditable(root: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        val stack = ArrayDeque<AccessibilityNodeInfo>()
        stack.add(root)
        while (stack.isNotEmpty()) {
            val n = stack.removeFirst()
            if (n.isEditable && n.isVisibleToUser) return n
            for (i in 0 until n.childCount) {
                n.getChild(i)?.let { stack.add(it) }
            }
        }
        return null
    }

    private fun findTopEditText(root: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        val halfH = resources.displayMetrics.heightPixels / 2
        val rect = Rect()
        val stack = ArrayDeque<AccessibilityNodeInfo>()
        stack.add(root)
        while (stack.isNotEmpty()) {
            val n = stack.removeFirst()
            if (n.isEditable && n.isVisibleToUser) {
                n.getBoundsInScreen(rect)
                if (rect.top < halfH) return n
            }
            for (i in 0 until n.childCount) {
                n.getChild(i)?.let { stack.add(it) }
            }
        }
        return null
    }

    private fun findBottomEditText(root: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        val halfH = resources.displayMetrics.heightPixels / 2
        val rect = Rect()
        val stack = ArrayDeque<AccessibilityNodeInfo>()
        stack.add(root)
        while (stack.isNotEmpty()) {
            val n = stack.removeFirst()
            if (n.isEditable && n.isVisibleToUser) {
                n.getBoundsInScreen(rect)
                if (rect.bottom > halfH) return n
            }
            for (i in 0 until n.childCount) {
                n.getChild(i)?.let { stack.add(it) }
            }
        }
        return null
    }

    private fun findContactResultNode(root: AccessibilityNodeInfo, contact: String): AccessibilityNodeInfo? {
        val target = contact.lowercase().trim()
        val rect = Rect()
        val minY = (resources.displayMetrics.heightPixels * 0.14f).toInt()
        val stack = ArrayDeque<AccessibilityNodeInfo>()
        stack.add(root)
        var bestCandidate: AccessibilityNodeInfo? = null
        while (stack.isNotEmpty()) {
            val n = stack.removeFirst()
            if (!n.isEditable && n.isVisibleToUser) {
                n.getBoundsInScreen(rect)
                if (rect.top > minY) {
                    val t = n.text?.toString()?.lowercase().orEmpty()
                    val d = n.contentDescription?.toString()?.lowercase().orEmpty()
                    if (t.contains(target) || d.contains(target)) {
                        if (n.isClickable) return n
                        if (bestCandidate == null) bestCandidate = n
                    }
                }
            }
            for (i in 0 until n.childCount) {
                n.getChild(i)?.let { stack.add(it) }
            }
        }
        return bestCandidate
    }
}
