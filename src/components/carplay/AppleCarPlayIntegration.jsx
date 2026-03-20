/**
 * Apple CarPlay Integration Guide
 * دليل شامل لتفعيل ZIEN على أنظمة CarPlay الفعلية
 */

export const CarPlayIntegrationGuide = {
  /**
   * 1️⃣ المتطلبات الأساسية
   */
  requirements: {
    ios: 'iOS 14.0 أو أحدث',
    carplay: 'سيارة تدعم CarPlay (سلكي أو لاسلكي)',
    connectivity: 'USB أو WiFi/Bluetooth',
    permissions: [
      'الموقع (Location)',
      'الميكروفون (Microphone)',
      'الكاميرا (Camera - اختياري)',
      'الإشعارات (Notifications)'
    ]
  },

  /**
   * 2️⃣ خطوات التفعيل على iPhone
   */
  iPhoneSetup: [
    {
      step: 1,
      title: 'تثبيت التطبيق',
      description: 'افتح ZIEN في Safari على iPhone',
      action: 'اضغط على زر Share ثم "Add to Home Screen"',
      icon: '📱'
    },
    {
      step: 2,
      title: 'منح الصلاحيات',
      description: 'Settings → ZIEN → Permissions',
      action: 'فعّل: الموقع، الميكروفون، الإشعارات',
      icon: '⚙️'
    },
    {
      step: 3,
      title: 'تفعيل CarPlay',
      description: 'Settings → General → CarPlay',
      action: 'اختر سيارتك من القائمة',
      icon: '🚗'
    },
    {
      step: 4,
      title: 'ترتيب التطبيقات',
      description: 'في إعدادات CarPlay',
      action: 'اضف ZIEN إلى شاشة CarPlay الرئيسية',
      icon: '📲'
    }
  ],

  /**
   * 3️⃣ تفعيل Siri Shortcuts
   */
  siriSetup: [
    {
      step: 1,
      title: 'فتح تطبيق Shortcuts',
      description: 'التطبيق المدمج في iOS',
      action: 'افتح تطبيق Shortcuts',
      icon: '⚡'
    },
    {
      step: 2,
      title: 'إنشاء Shortcut جديد',
      description: 'اضغط + في الزاوية',
      action: 'Add Action → Scripting → Get Contents of URL',
      icon: '➕'
    },
    {
      step: 3,
      title: 'إضافة رابط RARE',
      description: 'نسخ الرابط من صفحة الإعدادات',
      action: 'الصق رابط siriShortcut function',
      icon: '🔗'
    },
    {
      step: 4,
      title: 'إضافة نطق الرد',
      description: 'Add Action → Speak Text',
      action: 'اختر "Speak {{Result}}"',
      icon: '🔊'
    },
    {
      step: 5,
      title: 'حفظ وتسمية',
      description: 'اضغط Done',
      action: 'سمّه "RARE" أو "رير"',
      icon: '💾'
    },
    {
      step: 6,
      title: 'الاختبار',
      description: 'قل للـ Siri',
      action: '"Hey Siri, RARE"',
      icon: '🎤'
    }
  ],

  /**
   * 4️⃣ أوامر Siri المدعومة
   */
  siriCommands: {
    navigation: [
      '"Hey Siri, RARE خذني للمنزل"',
      '"Hey Siri, RARE وجهني للعمل"',
      '"Hey Siri, RARE أقرب محطة وقود"',
      '"Hey Siri, RARE أين أقرب مطعم"'
    ],
    information: [
      '"Hey Siri, RARE ما حالة الطقس"',
      '"Hey Siri, RARE ما مواعيدي اليوم"',
      '"Hey Siri, RARE كم الساعة في دبي"'
    ],
    control: [
      '"Hey Siri, RARE شغل الموسيقى"',
      '"Hey Siri, RARE شغل التكييف"',
      '"Hey Siri, RARE أغلق النوافذ"'
    ],
    business: [
      '"Hey Siri, RARE ما آخر الفواتير"',
      '"Hey Siri, RARE عرض مبيعات اليوم"',
      '"Hey Siri, RARE أنشئ تقرير سريع"'
    ]
  },

  /**
   * 5️⃣ تفعيل Wake Word Detection
   */
  wakeWordSetup: {
    title: 'تفعيل "هاي رير" في CarPlay',
    steps: [
      'افتح ZIEN CarPlay على شاشة السيارة',
      'اذهب إلى الإعدادات (⚙️)',
      'فعّل "Wake Word Detection"',
      'الآن يمكنك قول "هاي رير" مباشرة بدون Siri'
    ],
    note: '⚠️ يحتاج اتصال دائم بالإنترنت للتعرف على الصوت'
  },

  /**
   * 6️⃣ استكشاف الأخطاء
   */
  troubleshooting: [
    {
      problem: 'ZIEN لا يظهر في CarPlay',
      solutions: [
        'تأكد من إضافة التطبيق للـ Home Screen',
        'أعد تشغيل iPhone',
        'أعد توصيل CarPlay',
        'تحقق من إعدادات CarPlay في Settings'
      ]
    },
    {
      problem: 'الميكروفون لا يعمل',
      solutions: [
        'Settings → ZIEN → Microphone → Allow',
        'تأكد من عدم كتم صوت السيارة',
        'جرب إعادة تشغيل التطبيق'
      ]
    },
    {
      problem: 'Siri Shortcuts لا تعمل',
      solutions: [
        'تأكد من اتصال الإنترنت',
        'أعد إنشاء Shortcut',
        'تحقق من رابط الـ function',
        'جرب "Hey Siri" بدلاً من الضغط'
      ]
    },
    {
      problem: 'RARE لا يفهم اللهجة',
      solutions: [
        'جرب إعادة صياغة الجملة',
        'استخدم كلمات أوضح',
        'تحدث ببطء أكثر',
        'تحقق من إعدادات اللغة'
      ]
    }
  ],

  /**
   * 7️⃣ نصائح لأفضل تجربة
   */
  bestPractices: [
    '🎤 تحدث بوضوح في بيئة هادئة',
    '🔊 ارفع صوت السيارة قليلاً',
    '⏱️ انتظر صوت التأكيد قبل التحدث',
    '🌐 تأكد من اتصال إنترنت قوي',
    '🔋 احتفظ بـ iPhone مشحون',
    '📱 استخدم أحدث إصدار iOS',
    '🚗 توقف قبل إعداد الوجهات المعقدة',
    '🎵 جرب الموسيقى للتأكد من الصوت'
  ],

  /**
   * 8️⃣ الميزات الحصرية في CarPlay
   */
  exclusiveFeatures: [
    {
      feature: 'التنقل الذكي مع الزحام',
      description: 'مسارات بديلة تلقائية عند الزحام',
      icon: '🚦'
    },
    {
      feature: 'تكامل السيارة',
      description: 'التحكم بالتكييف والنوافذ صوتياً',
      icon: '❄️'
    },
    {
      feature: 'تنبيهات استباقية',
      description: 'تحذيرات الطقس، المواعيد، الصيانة',
      icon: '⚠️'
    },
    {
      feature: 'موسيقى ذكية',
      description: 'قوائم تشغيل حسب المزاج والوقت',
      icon: '🎵'
    },
    {
      feature: 'رسائل صوتية',
      description: 'إرسال واستقبال رسائل بدون لمس',
      icon: '💬'
    },
    {
      feature: 'حفظ الوجهات',
      description: 'وجهات محفوظة للوصول السريع',
      icon: '⭐'
    }
  ],

  /**
   * 9️⃣ تطبيقات Apple Watch
   */
  appleWatchIntegration: {
    features: [
      'بدء RARE من الساعة',
      'عرض المسار على الخريطة',
      'التحكم بالموسيقى',
      'قراءة الإشعارات',
      'مشاركة الموقع'
    ],
    setup: [
      'تثبيت ZIEN على iPhone',
      'سيظهر تلقائياً على Apple Watch',
      'فعّل الإشعارات في Watch app',
      'جرب "Hey Siri, RARE" من الساعة'
    ]
  },

  /**
   * 🔟 الأمان والخصوصية
   */
  security: {
    dataProtection: [
      '🔒 جميع البيانات مشفرة end-to-end',
      '🚫 لا نسجل المحادثات الصوتية',
      '📍 الموقع يُستخدم فقط عند الطلب',
      '🗑️ يمكنك حذف جميع البيانات أي وقت'
    ],
    permissions: [
      'الموقع: للتنقل والطقس فقط',
      'الميكروفون: للأوامر الصوتية فقط',
      'التقويم: لعرض المواعيد (اختياري)',
      'جهات الاتصال: للرسائل (اختياري)'
    ]
  }
};

export default CarPlayIntegrationGuide;