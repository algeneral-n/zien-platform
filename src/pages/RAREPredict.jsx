import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, TrendingUp, DollarSign, Activity, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { getTranslation, getCurrentLanguage } from "../components/utils/translations";
import RarePredictEngine from "../components/ai/RarePredictEngine";

export default function RAREPredict() {
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [loading, setLoading] = useState(false);
  const t = (key) => getTranslation(key, currentLanguage);

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const { data: predictions, refetch, isLoading } = useQuery({
    queryKey: ['rare-predictions'],
    queryFn: () => RarePredictEngine.predictRisks(),
    initialData: { predictions: [], summary: {} }
  });

  const handleRefresh = async () => {
    setLoading(true);
    await refetch();
    setLoading(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'from-red-500 to-rose-600';
      case 'high': return 'from-orange-500 to-amber-600';
      case 'medium': return 'from-yellow-500 to-orange-500';
      case 'low': return 'from-blue-500 to-cyan-500';
      default: return 'from-gray-500 to-slate-600';
    }
  };

  const getRiskIcon = (type) => {
    switch (type) {
      case 'financial': return DollarSign;
      case 'operational': return Activity;
      case 'security': return Shield;
      default: return AlertTriangle;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">RARE Predict</h1>
              <p className="text-lg text-white/90">
                {currentLanguage === 'ar' ? 'التنبؤ الذكي بالمخاطر المحتملة' : 'Smart Risk Prediction'}
              </p>
            </div>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={loading || isLoading}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-xl"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-xl">
          <CardContent className="p-6">
            <p className="text-sm opacity-90 mb-1">{currentLanguage === 'ar' ? 'مخاطر حرجة' : 'Critical'}</p>
            <p className="text-4xl font-bold">{predictions.summary?.critical || 0}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-xl">
          <CardContent className="p-6">
            <p className="text-sm opacity-90 mb-1">{currentLanguage === 'ar' ? 'مخاطر عالية' : 'High'}</p>
            <p className="text-4xl font-bold">{predictions.summary?.high || 0}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500 to-orange-500 text-white shadow-xl">
          <CardContent className="p-6">
            <p className="text-sm opacity-90 mb-1">{currentLanguage === 'ar' ? 'مخاطر متوسطة' : 'Medium'}</p>
            <p className="text-4xl font-bold">{predictions.summary?.medium || 0}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
          <CardContent className="p-6">
            <p className="text-sm opacity-90 mb-1">{currentLanguage === 'ar' ? 'مخاطر منخفضة' : 'Low'}</p>
            <p className="text-4xl font-bold">{predictions.summary?.low || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Risk Predictions */}
      <div className="space-y-4">
        {predictions.predictions?.map((prediction, index) => {
          const Icon = getRiskIcon(prediction.type);
          
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader className={`bg-gradient-to-r ${getSeverityColor(prediction.severity)} text-white`}>
                  <CardTitle className="flex items-center gap-3">
                    <Icon className="w-6 h-6" />
                    {prediction.title}
                    <Badge className="ml-auto bg-white/20">
                      {currentLanguage === 'ar' ? 
                        `درجة الخطر: ${(prediction.risk_score * 100).toFixed(0)}%` :
                        `Risk Score: ${(prediction.risk_score * 100).toFixed(0)}%`
                      }
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{currentLanguage === 'ar' ? 'الوصف:' : 'Description:'}</h4>
                      <p className="text-gray-700">{prediction.description}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{currentLanguage === 'ar' ? 'التأثير المتوقع:' : 'Expected Impact:'}</h4>
                      <p className="text-gray-700">{prediction.impact}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{currentLanguage === 'ar' ? 'التوصية:' : 'Recommendation:'}</h4>
                      <p className="text-blue-700 font-medium">{prediction.recommendation}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                      <div>
                        <p className="text-sm text-gray-600">{currentLanguage === 'ar' ? 'النتيجة المتوقعة:' : 'Predicted Outcome:'}</p>
                        <p className="font-semibold text-gray-900">{prediction.predicted_outcome}</p>
                      </div>
                      <Badge variant="outline" className="text-sm">
                        ⏱️ {prediction.timeframe}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {predictions.predictions?.length === 0 && !isLoading && (
        <Card className="shadow-lg">
          <CardContent className="p-12 text-center">
            <TrendingUp className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {currentLanguage === 'ar' ? '🎉 رائع!' : '🎉 Great!'}
            </h3>
            <p className="text-gray-600">
              {currentLanguage === 'ar' 
                ? 'لم يتم رصد أي مخاطر كبيرة حالياً' 
                : 'No significant risks detected currently'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}