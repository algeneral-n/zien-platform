import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mic, Activity, Volume2, MessageSquare, Globe } from "lucide-react";
import { motion } from "framer-motion";

export default function VoiceAgent({ status = "preparing", interactions = [] }) {
  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-violet-50 border-indigo-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
              <Mic className="w-6 h-6 text-white" />
            </div>
            Voice Agent
          </CardTitle>
          <Badge className={status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}>
            {status === 'active' ? (
              <>
                <Activity className="w-3 h-3 ml-1 animate-pulse" />
                نشط
              </>
            ) : (
              <>
                <Activity className="w-3 h-3 ml-1" />
                قيد الإعداد
              </>
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Agent Status */}
        <div className="bg-white rounded-xl p-4 border border-indigo-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-indigo-600" />
            حالة الوكيل الصوتي
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-indigo-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">تفاعلات صوتية</p>
              <p className="text-2xl font-bold text-indigo-600">{interactions.length}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">دقة الفهم</p>
              <p className="text-2xl font-bold text-purple-600">
                {status === 'active' ? '96%' : '--'}
              </p>
            </div>
          </div>
        </div>

        {/* Voice Features */}
        <div className="bg-white rounded-xl p-4 border border-indigo-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600" />
            المميزات الصوتية
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-indigo-600" />
                <span className="text-sm text-gray-700">Wake Word Detection</span>
              </div>
              <Badge className={status === 'active' ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'}>
                {status === 'active' ? 'فعال' : 'قريباً'}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-indigo-600" />
                <span className="text-sm text-gray-700">Text-to-Speech</span>
              </div>
              <Badge className={status === 'active' ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'}>
                {status === 'active' ? 'فعال' : 'قريباً'}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-indigo-600" />
                <span className="text-sm text-gray-700">10+ لغات</span>
              </div>
              <Badge className={status === 'active' ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'}>
                {status === 'active' ? 'فعال' : 'قريباً'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Recent Interactions */}
        {interactions.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-indigo-200">
            <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              آخر التفاعلات ({interactions.length})
            </h4>
            <div className="space-y-2">
              {interactions.slice(0, 3).map((interaction, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-indigo-50 rounded-lg p-3 border border-indigo-200"
                >
                  <p className="text-sm text-gray-900">{interaction.command}</p>
                  <p className="text-xs text-gray-500 mt-1">{interaction.timestamp}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Activation */}
        {status === 'preparing' && (
          <div className="bg-gradient-to-r from-indigo-500 to-violet-600 rounded-xl p-4 text-white">
            <h4 className="font-bold text-sm mb-2">تفعيل الوكيل الصوتي</h4>
            <p className="text-xs mb-3 opacity-90">
              الوكيل الصوتي قيد التطوير. سيكون متاحاً قريباً مع دعم كامل للأوامر الصوتية بـ 10+ لغات.
            </p>
            <Button size="sm" className="bg-white text-indigo-600 hover:bg-indigo-50" disabled>
              <Mic className="w-3 h-3 ml-1" />
              قريباً
            </Button>
          </div>
        )}

        {/* Current Tasks */}
        <div className="bg-white rounded-xl p-4 border border-indigo-200">
          <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600" />
            المهام الحالية
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">تدريب نماذج الصوت</span>
              <Activity className="w-4 h-4 text-yellow-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">دعم اللهجات العربية</span>
              <Activity className="w-4 h-4 text-yellow-600 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">تحسين دقة الفهم</span>
              <Activity className="w-4 h-4 text-yellow-600 animate-pulse" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}