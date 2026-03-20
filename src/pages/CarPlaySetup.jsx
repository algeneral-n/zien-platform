import React, { useState } from 'react';
import { Car, CheckCircle, AlertCircle, Apple, Smartphone, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import SiriShortcutsSetup from '../components/carplay/SiriShortcutsSetup';
import { CarPlayIntegrationGuide } from '../components/carplay/AppleCarPlayIntegration';

export default function CarPlaySetup() {
  const [currentLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  const [completedSteps, setCompletedSteps] = useState([]);

  const toggleStep = (step) => {
    setCompletedSteps(prev => 
      prev.includes(step) 
        ? prev.filter(s => s !== step)
        : [...prev, step]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-4 md:p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Car className="w-12 h-12 text-cyan-400" />
          <Apple className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
          {currentLanguage === 'ar' ? 'إعداد ZIEN CarPlay' : 'ZIEN CarPlay Setup'}
        </h1>
        <p className="text-gray-400">
          {currentLanguage === 'ar' 
            ? 'دليل شامل لتفعيل RARE AI في سيارتك'
            : 'Complete guide to activate RARE AI in your car'}
        </p>
      </div>

      <Tabs defaultValue="iphone" className="max-w-4xl mx-auto">
        <TabsList className="grid grid-cols-4 w-full bg-gray-800">
          <TabsTrigger value="iphone">📱 iPhone</TabsTrigger>
          <TabsTrigger value="siri">🎤 Siri</TabsTrigger>
          <TabsTrigger value="carplay">🚗 CarPlay</TabsTrigger>
          <TabsTrigger value="tips">💡 نصائح</TabsTrigger>
        </TabsList>

        {/* iPhone Setup */}
        <TabsContent value="iphone" className="space-y-4">
          <Card className="bg-gray-800/50 border-cyan-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-6 h-6 text-cyan-400" />
                {currentLanguage === 'ar' ? 'إعداد iPhone' : 'iPhone Setup'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {CarPlayIntegrationGuide.iPhoneSetup.map((step) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: step.step * 0.1 }}
                >
                  <div
                    onClick={() => toggleStep(`iphone-${step.step}`)}
                    className={`cursor-pointer p-4 rounded-lg border-2 transition-all ${
                      completedSteps.includes(`iphone-${step.step}`)
                        ? 'bg-green-900/30 border-green-500'
                        : 'bg-gray-700/50 border-gray-600 hover:border-cyan-500'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{step.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-white">
                            {step.step}. {step.title}
                          </h4>
                          {completedSteps.includes(`iphone-${step.step}`) ? (
                            <CheckCircle className="w-5 h-5 text-green-400" />
                          ) : (
                            <div className="w-5 h-5 border-2 border-gray-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{step.description}</p>
                        <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
                          {step.action}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border-blue-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-blue-400" />
                المتطلبات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-gray-300">
                  <strong>iOS:</strong> {CarPlayIntegrationGuide.requirements.ios}
                </p>
                <p className="text-sm text-gray-300">
                  <strong>السيارة:</strong> {CarPlayIntegrationGuide.requirements.carplay}
                </p>
                <div className="mt-3">
                  <p className="text-sm font-bold text-blue-300 mb-2">الصلاحيات المطلوبة:</p>
                  {CarPlayIntegrationGuide.requirements.permissions.map((perm, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      {perm}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Siri Setup */}
        <TabsContent value="siri" className="space-y-4">
          <SiriShortcutsSetup />
          
          <Card className="bg-gray-800/50 border-purple-500/30">
            <CardHeader>
              <CardTitle>خطوات إعداد Siri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {CarPlayIntegrationGuide.siriSetup.map((step) => (
                <div
                  key={step.step}
                  onClick={() => toggleStep(`siri-${step.step}`)}
                  className={`cursor-pointer p-4 rounded-lg border-2 transition-all ${
                    completedSteps.includes(`siri-${step.step}`)
                      ? 'bg-green-900/30 border-green-500'
                      : 'bg-gray-700/50 border-gray-600 hover:border-purple-500'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{step.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold">{step.step}. {step.title}</h4>
                        {completedSteps.includes(`siri-${step.step}`) && (
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{step.description}</p>
                      <Badge className="bg-purple-500/20 text-purple-300">
                        {step.action}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* CarPlay */}
        <TabsContent value="carplay" className="space-y-4">
          <Card className="bg-gray-800/50 border-cyan-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="w-6 h-6 text-cyan-400" />
                الميزات الحصرية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CarPlayIntegrationGuide.exclusiveFeatures.map((feature, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 rounded-lg p-4 border border-cyan-500/20"
                  >
                    <div className="text-3xl mb-2">{feature.icon}</div>
                    <h4 className="font-bold text-white mb-1">{feature.feature}</h4>
                    <p className="text-sm text-gray-400">{feature.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Troubleshooting */}
          <Card className="bg-gray-800/50 border-orange-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-6 h-6 text-orange-400" />
                استكشاف الأخطاء
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {CarPlayIntegrationGuide.troubleshooting.map((item, i) => (
                <div key={i} className="bg-gray-700/50 rounded-lg p-4">
                  <h4 className="font-bold text-orange-300 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    {item.problem}
                  </h4>
                  <div className="space-y-2">
                    {item.solutions.map((solution, j) => (
                      <div key={j} className="flex items-start gap-2 text-sm text-gray-300">
                        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        <span>{solution}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tips */}
        <TabsContent value="tips" className="space-y-4">
          <Card className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 border-purple-500/30">
            <CardHeader>
              <CardTitle>نصائح لأفضل تجربة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CarPlayIntegrationGuide.bestPractices.map((tip, i) => (
                  <div
                    key={i}
                    className="bg-white/10 rounded-lg p-3 text-sm text-white"
                  >
                    {tip}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Apple Watch */}
          <Card className="bg-gray-800/50 border-blue-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ⌚ Apple Watch
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <h4 className="font-bold text-blue-300">الميزات:</h4>
                {CarPlayIntegrationGuide.appleWatchIntegration.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
                    <CheckCircle className="w-4 h-4 text-blue-400" />
                    {feature}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Button */}
      <div className="text-center mt-8">
        <Link to={createPageUrl('CarPlay')}>
          <Button size="lg" className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 shadow-xl">
            <Car className="w-5 h-5 ml-2" />
            {currentLanguage === 'ar' ? 'افتح CarPlay الآن' : 'Open CarPlay Now'}
          </Button>
        </Link>
      </div>
    </div>
  );
}