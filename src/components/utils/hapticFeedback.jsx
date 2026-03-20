/**
 * Haptic Feedback Utility - إشعارات اهتزاز للإجراءات الهامة
 */

/**
 * تفعيل الاهتزاز حسب النوع
 */
export function triggerHaptic(type = 'light') {
  // التحقق من دعم Vibration API
  if (!navigator.vibrate) {
    console.log('⚠️ Haptic feedback not supported');
    return;
  }

  const patterns = {
    light: [10], // اهتزاز خفيف
    medium: [20], // اهتزاز متوسط
    heavy: [30], // اهتزاز قوي
    success: [10, 50, 10], // نبضتان سريعتان
    error: [50, 50, 50], // ثلاث نبضات قوية
    warning: [20, 100, 20], // نبضة تحذيرية
    selection: [5], // نقرة خفيفة
    impact: [15, 30, 15], // تأثير
    notification: [10, 100, 10, 100, 10], // إشعار
    longPress: [50, 100, 50] // ضغط طويل
  };

  const pattern = patterns[type] || patterns.light;
  
  try {
    navigator.vibrate(pattern);
  } catch (error) {
    console.error('Haptic feedback error:', error);
  }
}

/**
 * اهتزاز عند النجاح
 */
export function hapticSuccess() {
  triggerHaptic('success');
}

/**
 * اهتزاز عند الخطأ
 */
export function hapticError() {
  triggerHaptic('error');
}

/**
 * اهتزاز عند التحذير
 */
export function hapticWarning() {
  triggerHaptic('warning');
}

/**
 * اهتزاز عند التحديد
 */
export function hapticSelection() {
  triggerHaptic('selection');
}

/**
 * اهتزاز عند الإشعار
 */
export function hapticNotification() {
  triggerHaptic('notification');
}

/**
 * إيقاف جميع الاهتزازات
 */
export function stopHaptic() {
  if (navigator.vibrate) {
    navigator.vibrate(0);
  }
}

/**
 * اهتزاز مخصص بنمط محدد
 */
export function customHaptic(pattern) {
  if (!navigator.vibrate) return;
  
  try {
    navigator.vibrate(pattern);
  } catch (error) {
    console.error('Custom haptic error:', error);
  }
}

export default {
  triggerHaptic,
  hapticSuccess,
  hapticError,
  hapticWarning,
  hapticSelection,
  hapticNotification,
  stopHaptic,
  customHaptic
};