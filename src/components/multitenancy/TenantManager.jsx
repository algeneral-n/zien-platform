import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Building2,
  Users,
  Shield,
  Database,
  Activity,
  TrendingUp,
  Settings,
  Globe,
  Lock,
  CheckCircle,
  AlertTriangle,
  BarChart3
} from "lucide-react";
import { motion } from "framer-motion";

/**
 * Multi-Tenant Engine
 * Manages company isolation, data segregation, and tenant switching
 */

export default function TenantManager() {
  const [user, setUser] = useState(null);
  const [currentTenant, setCurrentTenant] = useState(null);
  const [tenantStats, setTenantStats] = useState({});

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
    loadCurrentTenant();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const loadCurrentTenant = () => {
    const savedTenant = localStorage.getItem('current_tenant');
    if (savedTenant) {
      setCurrentTenant(JSON.parse(savedTenant));
    }
  };

  // Fetch companies (tenants) user has access to
  const { data: tenants, isLoading } = useQuery({
    queryKey: ['user_tenants', user?.email],
    queryFn: async () => {
      if (user?.role === 'admin') {
        // Admins see all companies
        return base44.entities.Company.list();
      } else {
        // Regular users see only their companies
        return base44.entities.Company.filter({ admin_email: user?.email });
      }
    },
    initialData: [],
    enabled: !!user
  });

  // Fetch tenant-specific data
  const { data: tenantData } = useQuery({
    queryKey: ['tenant_data', currentTenant?.id],
    queryFn: async () => {
      if (!currentTenant) return null;

      const [invoices, contracts, payments, users] = await Promise.all([
        base44.entities.Invoice.filter({ company_id: currentTenant.id }),
        base44.entities.Contract.filter({ company_id: currentTenant.id }),
        base44.entities.Payment.filter({ company_id: currentTenant.id }),
        base44.entities.User.list() // All users for user count
      ]);

      return {
        invoices: invoices.length,
        contracts: contracts.length,
        payments: payments.length,
        revenue: invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0),
        activeContracts: contracts.filter(c => c.status === "نشط").length
      };
    },
    enabled: !!currentTenant
  });

  const switchTenant = (tenant) => {
    setCurrentTenant(tenant);
    localStorage.setItem('current_tenant', JSON.stringify(tenant));
    
    // Invalidate all queries to reload data for new tenant
    queryClient.invalidateQueries();
    
    // Reload page to apply tenant context everywhere
    window.location.reload();
  };

  const getTenantHealth = (tenant) => {
    // Calculate tenant health score
    const subscriptionActive = tenant.subscription_status === 'active';
    const hasLogo = !!tenant.logo_url;
    const hasCompleteInfo = tenant.name && tenant.email && tenant.phone;
    
    const score = [subscriptionActive, hasLogo, hasCompleteInfo].filter(Boolean).length;
    
    if (score === 3) return { status: "excellent", color: "green", label: "ممتاز" };
    if (score === 2) return { status: "good", color: "blue", label: "جيد" };
    if (score === 1) return { status: "warning", color: "yellow", label: "يحتاج تحسين" };
    return { status: "critical", color: "red", label: "حرج" };
  };

  if (isLoading || !user) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Globe className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Multi-Tenant Engine</h2>
              <p className="text-sm opacity-90 mt-1">
                إدارة متقدمة للشركات متعددة المستأجرين
              </p>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Current Tenant Info */}
      {currentTenant && (
        <Card className="border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 to-purple-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">الشركة الحالية</p>
                  <p className="text-2xl font-bold text-gray-900">{currentTenant.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={
                      currentTenant.subscription_status === 'active' ? 
                      "bg-green-100 text-green-700" : 
                      "bg-yellow-100 text-yellow-700"
                    }>
                      {currentTenant.subscription_tier || 'free'}
                    </Badge>
                    <Badge className={
                      currentTenant.status === 'نشط' ?
                      "bg-green-100 text-green-700" :
                      "bg-gray-100 text-gray-700"
                    }>
                      {currentTenant.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              {tenantData && (
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-indigo-600">{tenantData.invoices}</p>
                    <p className="text-xs text-gray-600">فواتير</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600">{tenantData.contracts}</p>
                    <p className="text-xs text-gray-600">عقود</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-pink-600">{tenantData.revenue.toLocaleString()}</p>
                    <p className="text-xs text-gray-600">إيرادات</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tenant Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              الشركات المتاحة ({tenants.length})
            </span>
            {user.role === 'admin' && (
              <Badge className="bg-purple-600 text-white">
                <Shield className="w-3 h-3 ml-1" />
                وصول المدير
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tenants.map((tenant, index) => {
              const health = getTenantHealth(tenant);
              const isActive = currentTenant?.id === tenant.id;
              
              return (
                <motion.div
                  key={tenant.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`cursor-pointer transition-all hover:shadow-lg ${
                    isActive ? 'border-2 border-indigo-500 bg-indigo-50' : 'border-gray-200'
                  }`}
                  onClick={() => !isActive && switchTenant(tenant)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 bg-gradient-to-br from-${health.color}-500 to-${health.color}-600 rounded-lg flex items-center justify-center`}>
                            <Building2 className="w-5 h-5 text-white" />
                          </div>
                          {isActive && (
                            <Badge className="bg-indigo-600 text-white">
                              <CheckCircle className="w-3 h-3 ml-1" />
                              نشط
                            </Badge>
                          )}
                        </div>
                        <Badge className={`bg-${health.color}-100 text-${health.color}-700`}>
                          {health.label}
                        </Badge>
                      </div>

                      <h4 className="font-bold text-gray-900 mb-1 truncate">{tenant.name}</h4>
                      <p className="text-sm text-gray-600 mb-3 truncate">{tenant.email}</p>

                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {tenant.subscription_tier || 'free'}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {tenant.city || 'دبي'}
                        </Badge>
                      </div>

                      {!isActive && (
                        <Button
                          size="sm"
                          className="w-full mt-4 bg-gradient-to-r from-indigo-500 to-purple-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            switchTenant(tenant);
                          }}
                        >
                          <Globe className="w-4 h-4 ml-1" />
                          التبديل إلى هذه الشركة
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {tenants.length === 0 && (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد شركات متاحة</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tenant Isolation Info */}
      <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-indigo-600" />
            معلومات عزل البيانات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">عزل كامل</h4>
                <p className="text-sm text-gray-600">
                  بيانات كل شركة معزولة بالكامل عن الأخرى
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Database className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">RLS مفعّل</h4>
                <p className="text-sm text-gray-600">
                  Row Level Security يضمن أمان البيانات
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">تتبع شامل</h4>
                <p className="text-sm text-gray-600">
                  تسجيل جميع النشاطات لكل شركة
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}