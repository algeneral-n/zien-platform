import React from 'react';
import { motion } from 'framer-motion';
import { Cloud, HardDrive, Shield, Zap } from 'lucide-react';
import CloudStorageManager from '../components/storage/CloudStorageManager';

export default function CloudStorage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* العنوان */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-xl">
              <Cloud className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-3">
            التخزين السحابي
          </h1>
          <p className="text-gray-600 text-lg">
            إدارة ملفاتك عبر Google Drive و Dropbox و OneDrive
          </p>
        </motion.div>

        {/* المميزات */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <HardDrive className="w-8 h-8 text-blue-500 mb-3" />
            <h3 className="font-bold text-lg mb-2">تخزين موحد</h3>
            <p className="text-sm text-gray-600">
              إدارة جميع ملفاتك من مكان واحد
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <Shield className="w-8 h-8 text-green-500 mb-3" />
            <h3 className="font-bold text-lg mb-2">آمن ومشفر</h3>
            <p className="text-sm text-gray-600">
              اتصالات آمنة مع OAuth 2.0
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <Zap className="w-8 h-8 text-purple-500 mb-3" />
            <h3 className="font-bold text-lg mb-2">سريع وسلس</h3>
            <p className="text-sm text-gray-600">
              رفع وتحميل فوري للملفات
            </p>
          </motion.div>
        </div>

        {/* مدير التخزين السحابي */}
        <CloudStorageManager />
      </div>
    </div>
  );
}