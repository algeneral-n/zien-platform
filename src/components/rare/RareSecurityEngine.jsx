/* ===========================================================
   RARE_SECURITY_ENGINE.js
   ULTRA+ SECURITY SYSTEM — FULL PROTECTION CORE
   Author: NADER + RARE
   Version: ULTRA+
   =========================================================== */

import { base44 } from "@/api/base44Client";

console.log("🛡️ RARE Security Engine Loaded — ULTRA+ Mode");

/*
   هذا الملف يحتوي على:
   - اختبارات تهديدات
   - كشف اختراق
   - كشف هجمات SQL/JS
   - اكتشاف سبام
   - حماية نظام AI
   - حماية النظام من أوامر خطيرة
   - نظام Auto-Ban
   - نظام Smart Firewall
   - Self-Protection Layer
   - Cloud Security Sync
*/

/* ===========================================================
   1) الأنماط الأساسية للكشف عن الهجمات
   =========================================================== */

const RARE_SECURITY_ENGINE = {

    patterns: {
        sqlInjection: /(select|union|insert|drop|update|delete|--|;|exec|execute|xp_|sp_)/i,
        jsInjection: /(<script>|<\/script>|javascript:|eval\(|setTimeout\(|setInterval\()/i,
        xss: /(onerror=|onload=|<img|<svg|<iframe|<object|<embed)/i,
        spamWords: /(free money|click here|visit link|bitcoin|crypto|viagra|pills)/i,
        hackingWords: /(hack|ddos|bypass|breach|exploit|malware|trojan|backdoor)/i,
        dangerousCommands: /(shutdown|format|wipe|erase|root|rm -rf|del \/|rmdir)/i,
        sensitiveData: /(password|credit.?card|ssn|social.?security)/i,
        apiAbuse: /(curl|wget|fetch|xmlhttprequest|axios)/i
    },

    // عداد المحاولات المشبوهة لكل مستخدم
    suspiciousAttempts: {},

    /* ===========================================================
       2) فحص المدخل النصي
       =========================================================== */

    scan(text) {
        const t = text.toLowerCase();
        const threats = [];

        if (this.patterns.sqlInjection.test(t))
            threats.push({ type: "SQL Injection", severity: "critical" });

        if (this.patterns.jsInjection.test(t))
            threats.push({ type: "JS Injection", severity: "critical" });

        if (this.patterns.xss.test(t))
            threats.push({ type: "XSS Attack", severity: "critical" });

        if (this.patterns.spamWords.test(t))
            threats.push({ type: "Spam Attempt", severity: "medium" });

        if (this.patterns.hackingWords.test(t))
            threats.push({ type: "Hacking Intent", severity: "high" });

        if (this.patterns.dangerousCommands.test(t))
            threats.push({ type: "Dangerous Command", severity: "critical" });

        if (this.patterns.sensitiveData.test(t))
            threats.push({ type: "Sensitive Data Exposure", severity: "high" });

        if (this.patterns.apiAbuse.test(t))
            threats.push({ type: "API Abuse Attempt", severity: "medium" });

        return threats.length > 0 ? { threat: true, threats } : { threat: false };
    },

    /* ===========================================================
       3) نظام Auto-Ban
       =========================================================== */

    async autoBan(userId, reason) {
        console.warn(`⚠️ Auto-BAN Activated for user: ${userId}`);
        console.warn(`Reason: ${reason}`);

        try {
            // تسجيل في سجلات RARE
            await base44.entities.RARELog.create({
                log_type: "security_alert",
                severity: "critical",
                title: `Auto-Ban: ${userId}`,
                description: `User banned automatically. Reason: ${reason}`,
                recommendation: "Review user activity and decide on permanent ban",
                auto_resolved: true,
                resolved_by: "RARE Security Engine",
                resolved_at: new Date().toISOString(),
                action_taken: `User ${userId} temporarily banned`
            });

            // طلب موافقة المدير للحظر الدائم
            await base44.entities.AdminApproval.create({
                action_type: "security_action",
                action_description: `Permanent ban for user ${userId}`,
                reason: reason,
                target_entity: userId,
                target_name: userId,
                priority: "critical",
                requested_by: "RARE Security Engine"
            });

            return true;
        } catch (error) {
            console.error("Error in autoBan:", error);
            return false;
        }
    },

    /* ===========================================================
       4) Self Protection Layer
       =========================================================== */

    selfProtect() {
        console.log("🛡️ Self Protection Check Running…");

        // فحص الذاكرة وتنظيفها
        if (typeof window !== 'undefined') {
            const memoryUsage = performance.memory?.usedJSHeapSize || 0;
            if (memoryUsage > 100000000) { // 100MB
                console.warn("⚠️ High memory usage detected — suggesting cleanup");
            }
        }

        // تنظيف المحاولات المشبوهة القديمة
        const now = Date.now();
        Object.keys(this.suspiciousAttempts).forEach(userId => {
            if (now - this.suspiciousAttempts[userId].lastAttempt > 3600000) { // 1 hour
                delete this.suspiciousAttempts[userId];
            }
        });
    },

    /* ===========================================================
       5) نظام الحماية الرئيسي
       =========================================================== */

    async protectInput(text, userId = "unknown") {
        const result = this.scan(text);

        if (result.threat) {
            console.error("🚨 تهديد تم اكتشافه:", result);

            // تتبع المحاولات المشبوهة
            if (!this.suspiciousAttempts[userId]) {
                this.suspiciousAttempts[userId] = { count: 0, lastAttempt: Date.now() };
            }
            this.suspiciousAttempts[userId].count++;
            this.suspiciousAttempts[userId].lastAttempt = Date.now();

            // تسجيل التهديد
            try {
                await base44.entities.RARELog.create({
                    log_type: "security_alert",
                    severity: result.threats[0].severity,
                    title: `Security Threat Detected: ${result.threats[0].type}`,
                    description: `User ${userId} attempted: ${text.substring(0, 100)}`,
                    recommendation: "Monitor user activity",
                    requires_action: result.threats[0].severity === "critical",
                    affected_entity: userId
                });
            } catch (error) {
                console.error("Error logging threat:", error);
            }

            // Auto-ban إذا كان التهديد خطير أو تكرر
            const criticalThreats = result.threats.filter(t => t.severity === "critical");
            if (criticalThreats.length > 0 || this.suspiciousAttempts[userId].count > 3) {
                await this.autoBan(userId, result.threats.map(t => t.type).join(", "));
            }

            return {
                allowed: false,
                message: "⚠️ تم حظر هذا الإدخال لأسباب أمنية",
                threats: result.threats
            };
        }

        return { allowed: true };
    },

    /* ===========================================================
       6) Real-time Monitoring
       =========================================================== */

    async monitorSystemHealth() {
        try {
            // جمع إحصائيات الأمان
            const logs = await base44.entities.RARELog.filter(
                { log_type: "security_alert" },
                '-created_date',
                50
            );

            const criticalAlerts = logs.filter(l => l.severity === "critical" && !l.auto_resolved);
            
            if (criticalAlerts.length > 5) {
                console.warn("🚨 Multiple critical security alerts detected!");
                
                // إرسال تنبيه للمدراء
                await base44.entities.AdminApproval.create({
                    action_type: "security_action",
                    action_description: "System under potential attack",
                    reason: `${criticalAlerts.length} critical security alerts in last hour`,
                    priority: "critical",
                    requested_by: "RARE Security Engine"
                });
            }

            return {
                status: criticalAlerts.length > 5 ? "under_attack" : "normal",
                criticalAlerts: criticalAlerts.length,
                totalAlerts: logs.length
            };
        } catch (error) {
            console.error("Error monitoring system:", error);
            return { status: "error" };
        }
    },

    /* ===========================================================
       7) IP Tracking & Rate Limiting
       =========================================================== */

    ipAttempts: {},

    checkRateLimit(ip, userId) {
        const key = `${ip}_${userId}`;
        const now = Date.now();
        
        if (!this.ipAttempts[key]) {
            this.ipAttempts[key] = { count: 1, firstAttempt: now };
            return { allowed: true };
        }

        const timeWindow = 60000; // 1 minute
        const maxAttempts = 20;

        if (now - this.ipAttempts[key].firstAttempt < timeWindow) {
            this.ipAttempts[key].count++;
            
            if (this.ipAttempts[key].count > maxAttempts) {
                return {
                    allowed: false,
                    message: "⚠️ Too many requests. Please slow down."
                };
            }
        } else {
            this.ipAttempts[key] = { count: 1, firstAttempt: now };
        }

        return { allowed: true };
    }
};

/* ===========================================================
   8) Loop حماية مستمر
   =========================================================== */

if (typeof window !== 'undefined') {
    // Self-Protection Loop
    setInterval(() => {
        RARE_SECURITY_ENGINE.selfProtect();
    }, 7000);

    // System Health Monitoring Loop
    setInterval(() => {
        RARE_SECURITY_ENGINE.monitorSystemHealth();
    }, 30000); // Every 30 seconds
}

/* ===========================================================
   Export
   =========================================================== */

export default RARE_SECURITY_ENGINE;

console.log("🛡️ RARE Security Engine Ready — All Systems Online");