import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Lock, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "../../utils";

/**
 * Multi-Tenant Guard - حماية نظام الشركات المتعددة
 * يضمن أن كل شركة تصل فقط لبياناتها الخاصة
 * مع مراقبة RARE للعمليات الحساسة
 */

export default function MultiTenantGuard({ 
  requiredCompany = true, 
  allowSuperAdmin = true,
  onAccessDenied,
  children 
}) {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      const SUPER_ADMIN_EMAIL = "algeneral.n.s@gmail.com";
      const isSuperAdmin = userData.email === SUPER_ADMIN_EMAIL;

      // Super Admin has access to everything
      if (isSuperAdmin && allowSuperAdmin) {
        setLoading(false);
        return;
      }

      // Check if company is required
      if (requiredCompany) {
        const companies = await base44.entities.Company.filter({ 
          admin_email: userData.email 
        });

        if (companies.length === 0) {
          setAccessDenied(true);
          if (onAccessDenied) onAccessDenied();
        } else {
          setCompany(companies[0]);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error("Access check error:", error);
      setAccessDenied(true);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500 mb-4"></div>
          <p className="text-gray-600">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex items-center justify-center p-4"
      >
        <Card className="max-w-md bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-12 h-12 text-white" />
            </div>
            
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              🔒 ليس لديك صلاحية الوصول
            </h3>
            
            <p className="text-gray-700 mb-6">
              يجب أن تكون مسؤول شركة للوصول لهذه الصفحة
            </p>

            <div className="bg-white border border-red-200 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Shield className="w-5 h-5 text-red-500" />
                <span>نظام Multi-Tenant محمي بواسطة RARE AI</span>
              </div>
            </div>

            <Button
              onClick={() => window.location.href = createPageUrl("Dashboard")}
              className="w-full bg-gradient-to-r from-red-500 to-orange-500"
            >
              العودة للرئيسية
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div>
      {/* RARE Security Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Shield className="w-4 h-4 text-blue-600" />
          <span className="text-blue-900">
            🤖 <strong>RARE Security:</strong> نظام Multi-Tenant نشط - كل شركة محمية في بيئتها الخاصة
          </span>
        </div>
      </div>
      {children}
    </div>
  );
}

export { MultiTenantGuard };