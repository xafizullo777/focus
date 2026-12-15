package com.focusmate.app

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.hardware.camera2.CameraManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import java.net.URLEncoder

/**
 * Executes spoken English & Uzbek voice commands captured by NovaWakeService (v2.0).
 * Includes hands-free Telegram messaging & system gestures via NovaAccessibilityService.
 */
object NovaCommandRouter {

    private var torchEnabled = false

    fun execute(context: Context, rawText: String): String {
        val text = rawText.trim()
        if (text.isBlank()) return "Buyruq eshitilmadi"
        val lower = text.lowercase()
            .replace("'", "")
            .replace("‘", "")
            .replace("’", "")
            .replace("`", "")

        // 0. Hands-free Telegram message sending via NovaAccessibilityService
        val tgMsg = parseTelegramMessageCommand(text)
        if (tgMsg != null) {
            val (contact, message) = tgMsg
            val acc = NovaAccessibilityService.instance
            if (acc == null) {
                openAccessibilitySettings(context)
                return "⚙️ Sozlamalarda FocusMate (Nova) ni yoqing"
            }
            return if (acc.sendTelegramMessage(contact, message)) {
                "✉️ Telegram: $contact ga yozilmoqda..."
            } else {
                "Telegram ilovasi topilmadi"
            }
        }

        // 0b. Type directly into currently focused text box ("yoz: ..." / "type ...")
        val directType = Regex("""^(?:yoz|type|matn yoz)[:\s]+(.+)$""", RegexOption.IGNORE_CASE).find(text)
        if (directType != null) {
            val toType = directType.groupValues[1].trim()
            val acc = NovaAccessibilityService.instance
            if (acc != null && toType.isNotBlank()) {
                return if (acc.typeIntoFocusedField(toType)) "⌨️ Yozildi: $toType" else "Matn maydoni tanlanmagan"
            }
        }

        // 0c. System Accessibility actions (Back, Home, Screenshot, Scroll, Lock Screen)
        NovaAccessibilityService.instance?.let { acc ->
            when {
                lower == "orqaga" || lower == "back" || lower == "go back" -> {
                    acc.performBack(); return "◀️ Orqaga"
                }
                lower == "bosh ekran" || lower == "home" || lower == "go home" -> {
                    acc.performHome(); return "🏠 Bosh ekran"
                }
                lower.contains("skrinshot") || lower.contains("screenshot") -> {
                    acc.performScreenshot(); return "📸 Skrinshot olindi"
                }
                lower.contains("pastga sur") || lower.contains("scroll down") -> {
                    acc.performScroll(true); return "⬇️ Pastga surildi"
                }
                lower.contains("tepaga sur") || lower.contains("scroll up") -> {
                    acc.performScroll(false); return "⬆️ Tepaga surildi"
                }
                lower.contains("bildirishnoma") || lower == "notifications" -> {
                    acc.performNotifications(); return "🔔 Bildirishnomalar"
                }
                lower.contains("ekranni yop") || lower == "lock screen" -> {
                    acc.performLockScreen(); return "🔒 Ekran qulflandi"
                }
                else -> Unit
            }
        }

        // 1. Flashlight / Torch control
        if (lower.contains("fonarik") || lower.contains("chiroq") || lower.contains("flashlight") || lower.contains("torch")) {
            val turnOff = lower.contains("ochir") || lower.contains("off") || lower.contains("stop")
            val turnOn = lower.contains("yoq") || lower.contains("on") || lower.contains("start")
            val nextState = when {
                turnOff -> false
                turnOn -> true
                else -> !torchEnabled
            }
            return if (setFlashlight(context, nextState)) {
                if (nextState) "🔦 Chiroq yoqildi" else "🔦 Chiroq o'chirildi"
            } else {
                "Chiroqni boshqarib bo'lmadi"
            }
        }

        // 2. FocusMate direct commands (Timer, Lock, Stats, Tasks)
        val minuteMatch = Regex("""(\d+)\s*(minut|daqiqa|min|minute|minutes)""").find(lower)
        if (minuteMatch != null && (lower.contains("taymer") || lower.contains("timer") || lower.contains("fokus") || lower.contains("dars"))) {
            val mins = minuteMatch.groupValues[1]
            sendToFocusMate(context, "START_TIMER", mins)
            return "⏱ $mins daqiqalik taymer boshlandi"
        }

        if (lower.contains("darsni boshla") || lower.contains("taymerni boshla") || lower.contains("start timer") || lower.contains("start focus")) {
            sendToFocusMate(context, "START_TIMER", "25")
            return "⏱ Fokus taymeri boshlandi"
        }

        if (lower.contains("taymerni toxtat") || lower.contains("stop timer") || lower.contains("pauza") || lower.contains("pause timer")) {
            sendToFocusMate(context, "PAUSE_TIMER", "")
            return "⏸ Taymer to'xtatildi"
        }

        if (lower.contains("qulfni yoq") || lower.contains("lock on") || lower.contains("qattiq qulf")) {
            sendToFocusMate(context, "LOCK_ON", "")
            return "🔒 Qattiq Qulf yoqildi"
        }

        if (lower.contains("qulfni ochir") || lower.contains("lock off")) {
            sendToFocusMate(context, "LOCK_OFF", "")
            return "🔓 Qulf so'rovi yuborildi"
        }

        if (lower.contains("statistika") || lower.contains("stats") || lower.contains("hisobot")) {
            sendToFocusMate(context, "OPEN_STATS", "")
            return "📊 Statistika ochilmoqda"
        }

        if (lower.startsWith("vazifa qosh") || lower.startsWith("add task")) {
            val taskTitle = text.replace(Regex("(?i)^(vazifa qo['‘’`]?sh|add task)[:\\s]*"), "").trim()
            if (taskTitle.isNotBlank()) {
                sendToFocusMate(context, "ADD_TASK", taskTitle)
                return "✅ Vazifa qo'shildi: $taskTitle"
            }
        }

        if (lower == "focusmate" || lower.contains("focusmate") || lower.contains("ilovaga qayt") || lower.contains("uyga qayt")) {
            sendToFocusMate(context, "FOCUS_HOME", "")
            return "⚡ FocusMate ochilmoqda"
        }

        // 3. YouTube search
        if ((lower.contains("youtube") || lower.contains("yutub")) && (lower.contains("qidir") || lower.contains("search") || lower.contains("top"))) {
            val query = text
                .replace(Regex("(?i)(youtube|yutub)(da|dan)?"), "")
                .replace(Regex("(?i)(qidir|search|top|och|enter|open)"), "")
                .trim()
            if (query.isNotBlank()) {
                val url = "https://www.youtube.com/results?search_query=" + URLEncoder.encode(query, "UTF-8")
                openUrl(context, url)
                return "▶ YouTube'da qidirilmoqda: $query"
            }
        }

        // 4. Google search
        if (lower.startsWith("google") || lower.startsWith("gugl") || lower.startsWith("search ") || lower.endsWith("qidir")) {
            val query = text
                .replace(Regex("(?i)^(google|gugl|search)(da|dan)?\\s*"), "")
                .replace(Regex("(?i)\\s*(qidir|search)$"), "")
                .trim()
            if (query.isNotBlank() && query.length > 1) {
                val url = "https://www.google.com/search?q=" + URLEncoder.encode(query, "UTF-8")
                openUrl(context, url)
                return "🔍 Google'da qidirilmoqda: $query"
            }
        }

        // 5. Settings shortcut
        if (lower.contains("sozlamalar") || lower == "settings" || lower == "open settings" || lower == "enter settings") {
            return try {
                context.startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                "⚙️ Sozlamalar ochilmoqda"
            } catch (_: Exception) {
                "Sozlamalarni ochib bo'lmadi"
            }
        }

        // 6. Launch any installed Android app
        val appTarget = extractAppQuery(lower)
        if (appTarget != null) {
            val launched = launchAppByName(context, appTarget)
            if (launched != null) {
                return "✨ $launched ochilmoqda..."
            }
        }

        if (lower.split(" ").size <= 2) {
            val directLaunch = launchAppByName(context, lower)
            if (directLaunch != null) {
                return "✨ $directLaunch ochilmoqda..."
            }
        }

        // 7. Fallback: Send spoken question directly to FocusMate Nova AI chat
        val intent = Intent(context, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(NovaWakeService.EXTRA_NOVA_QUERY, text)
        }
        context.startActivity(intent)
        return "✨ Nova javob tayyorlamoqda..."
    }

    private fun parseTelegramMessageCommand(raw: String): Pair<String, String>? {
        // Uzbek: "Telegramda Ali ga salom deb yoz" / "Telegramda Aliga qalaysan yubor"
        val uzRegex = Regex(
            """(?i)telegram(?:da|dan)?\s+(.+?)(?:\s+ga|ga)\s+(.+?)(?:\s+(?:deb\s+)?(?:yoz|yubor|jonat|jo['‘’`]?nat))?$"""
        )
        uzRegex.find(raw)?.let { m ->
            val contact = m.groupValues[1].trim()
            val msg = m.groupValues[2].trim()
            if (contact.isNotBlank() && msg.isNotBlank()) return contact to msg
        }

        // English: "Send telegram to Ali hello" / "Send message on telegram to Ali: hello"
        val enRegex1 = Regex(
            """(?i)(?:send|write|message)(?:\s+(?:a\s+)?message)?(?:\s+on)?\s+telegram\s+to\s+([a-zA-Z0-9_.\s]{2,24}?)(?:\s*[:,-]\s*|\s+saying\s+|\s+that\s+|\s+)(.+)$"""
        )
        enRegex1.find(raw)?.let { m ->
            val contact = m.groupValues[1].trim()
            val msg = m.groupValues[2].trim()
            if (contact.isNotBlank() && msg.isNotBlank()) return contact to msg
        }

        // English short: "Message Ali on telegram hello"
        val enRegex2 = Regex(
            """(?i)(?:message|text)\s+(.+?)\s+on\s+telegram\s+(.+)$"""
        )
        enRegex2.find(raw)?.let { m ->
            val contact = m.groupValues[1].trim()
            val msg = m.groupValues[2].trim()
            if (contact.isNotBlank() && msg.isNotBlank()) return contact to msg
        }

        return null
    }

    private fun openAccessibilitySettings(context: Context) {
        try {
            context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            })
        } catch (_: Exception) {
        }
    }

    private fun extractAppQuery(lower: String): String? {
        val patterns = listOf(
            Regex("""^(?:enter|open|launch|start|go to|run)\s+(.+)$"""),
            Regex("""^(.+?)\s*(?:ni och|ga kir|ni yoq|ni ishga tushir|och|kir)$"""),
            Regex("""^(?:och|kir)\s+(.+)$""")
        )
        for (p in patterns) {
            val m = p.find(lower)
            if (m != null) {
                val candidate = m.groupValues[1]
                    .replace(Regex("""^(?:the|my|app|ilova)\s+"""), "")
                    .replace(Regex("""\s+(?:app|ilova|ilovasini|ilovasiga)$"""), "")
                    .trim()
                if (candidate.isNotBlank()) return candidate
            }
        }
        return null
    }

    private fun launchAppByName(context: Context, rawName: String): String? {
        val query = rawName.lowercase().trim()
        if (query.length < 2) return null

        val aliasPackages = mapOf(
            "telegram" to listOf("org.telegram.messenger", "org.thunderdog.challegram", "nekox.messenger", "org.telegram.plus"),
            "telegramm" to listOf("org.telegram.messenger", "org.thunderdog.challegram"),
            "youtube" to listOf("com.google.android.youtube"),
            "yutub" to listOf("com.google.android.youtube"),
            "instagram" to listOf("com.instagram.android"),
            "insta" to listOf("com.instagram.android"),
            "whatsapp" to listOf("com.whatsapp"),
            "chrome" to listOf("com.android.chrome"),
            "brauzer" to listOf("com.android.chrome"),
            "gmail" to listOf("com.google.android.gm"),
            "quizlet" to listOf("com.quizlet.quizletandroid"),
            "chatgpt" to listOf("com.openai.chatgpt"),
            "gemini" to listOf("com.google.android.apps.bard"),
            "spotify" to listOf("com.spotify.music"),
            "kalkulyator" to listOf("com.google.android.calculator", "com.coloros.calculator", "com.oneplus.calculator", "com.android.calculator2"),
            "calculator" to listOf("com.google.android.calculator", "com.coloros.calculator", "com.android.calculator2"),
            "kamera" to listOf("com.oplus.camera", "com.oppo.camera", "com.android.camera", "com.google.android.GoogleCamera"),
            "camera" to listOf("com.oplus.camera", "com.oppo.camera", "com.android.camera", "com.google.android.GoogleCamera"),
            "galereya" to listOf("com.coloros.gallery3d", "com.google.android.apps.photos"),
            "xarita" to listOf("com.google.android.apps.maps"),
            "maps" to listOf("com.google.android.apps.maps")
        )

        val pm = context.packageManager

        aliasPackages[query]?.forEach { pkg ->
            val intent = pm.getLaunchIntentForPackage(pkg)
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(intent)
                val label = try {
                    pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
                } catch (_: Exception) {
                    query.replaceFirstChar { it.uppercase() }
                }
                return label
            }
        }

        val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(mainIntent, PackageManager.ResolveInfoFlags.of(0))
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(mainIntent, 0)
        }

        var bestPkg: String? = null
        var bestLabel: String? = null
        var bestScore = 0

        for (ri in resolved) {
            val pkg = ri.activityInfo?.packageName ?: continue
            if (pkg == context.packageName) continue
            val label = ri.loadLabel(pm)?.toString() ?: continue
            val lLabel = label.lowercase()
            val lPkg = pkg.lowercase()

            val score = when {
                lLabel == query -> 100
                lLabel.startsWith(query) -> 85
                lLabel.contains(query) -> 70
                lPkg.contains(query) && query.length >= 4 -> 60
                else -> 0
            }
            if (score > bestScore) {
                bestScore = score
                bestPkg = pkg
                bestLabel = label
            }
        }

        if (bestPkg != null && bestScore >= 60) {
            val intent = pm.getLaunchIntentForPackage(bestPkg) ?: return null
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            return bestLabel
        }
        return null
    }

    private fun setFlashlight(context: Context, enable: Boolean): Boolean {
        return try {
            val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
            val cameraId = cm.cameraIdList.firstOrNull() ?: return false
            cm.setTorchMode(cameraId, enable)
            torchEnabled = enable
            true
        } catch (_: Exception) {
            false
        }
    }

    private fun openUrl(context: Context, url: String) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (_: Exception) {
        }
    }

    private fun sendToFocusMate(context: Context, action: String, payload: String) {
        val intent = Intent(context, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(NovaWakeService.EXTRA_NOVA_ACTION, action)
            putExtra(NovaWakeService.EXTRA_NOVA_PAYLOAD, payload)
        }
        context.startActivity(intent)
    }
}
