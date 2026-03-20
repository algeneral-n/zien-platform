import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Code, Zap, CheckCircle } from "lucide-react";

export default function MobileAppGuide() {
  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="w-6 h-6 text-blue-600" />
          دليل تطبيق الموبايل الاحترافي
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-bold text-blue-900 mb-2">🎯 لماذا تطبيق Native؟</h3>
          <ul className="space-y-1 text-sm text-blue-800">
            <li>✅ تعرف صوتي أفضل 10x (دقة 95%+)</li>
            <li>✅ نطق طبيعي بجودة عالية</li>
            <li>✅ عمل كامل بدون إنترنت</li>
            <li>✅ إشعارات فورية Push</li>
            <li>✅ أداء أسرع 5x</li>
          </ul>
        </div>

        <div className="space-y-3">
          <div className="border-r-4 border-green-500 pr-4">
            <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Code className="w-4 h-4 text-green-600" />
              React Native (الأسهل)
            </h4>
            <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg text-xs overflow-x-auto">
{`# تثبيت
npm install -g react-native-cli
npx react-native init ZIENMobile

# المكتبات المطلوبة
npm install @react-native-voice/voice
npm install react-native-tts
npm install axios

# تشغيل
npx react-native run-android`}
            </pre>
          </div>

          <div className="border-r-4 border-purple-500 pr-4">
            <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-600" />
              Flutter (الأسرع)
            </h4>
            <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg text-xs overflow-x-auto">
{`# تثبيت
flutter create zien_mobile

# في pubspec.yaml أضف:
dependencies:
  speech_to_text: ^6.3.0
  flutter_tts: ^3.8.3
  http: ^1.1.0

# تشغيل
flutter run -d android`}
            </pre>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <h4 className="font-bold text-green-900 mb-2">📊 مقارنة الأداء</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>دقة الصوت:</span>
              <span className="font-bold">Web 60% → Native 95%</span>
            </div>
            <div className="flex justify-between">
              <span>السرعة:</span>
              <span className="font-bold">Native أسرع 5x</span>
            </div>
            <div className="flex justify-between">
              <span>Offline:</span>
              <span className="font-bold">Web جزئي → Native كامل</span>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
          <p className="text-sm text-yellow-900">
            <strong>💡 نصيحة:</strong> استخدم React Native إذا تعرف JavaScript، أو Flutter للأداء الأعلى.
            كلاهما مجاني 100%.
          </p>
        </div>

        <div className="pt-3 border-t">
          <p className="text-xs text-gray-600">
            📚 موارد مفيدة:<br/>
            • React Native: reactnative.dev<br/>
            • Flutter: flutter.dev<br/>
            • للربط مع ZIEN API - اتصل بالدعم
          </p>
        </div>
      </CardContent>
    </Card>
  );
}