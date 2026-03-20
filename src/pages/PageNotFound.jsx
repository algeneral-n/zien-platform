import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, LayoutDashboard, ArrowLeft, RefreshCw, Search, Compass } from "lucide-react";

export default function PageNotFound() {
  const [isAuth, setIsAuth] = React.useState(false);
  const [checking, setChecking] = React.useState(true);

  React.useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const ok = await base44.auth.isAuthenticated();
        if (!mounted) return;
        setIsAuth(!!ok);
      } finally {
        if (mounted) setChecking(false);
      }
    };
    run();
    return () => { mounted = false; };
  }, []);

  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = createPageUrl(isAuth ? "Home" : "Landing");
  };

  const primaryHome = isAuth ? createPageUrl("Home") : createPageUrl("Landing");
  const primaryDashboard = createPageUrl("AccountingDashboard");

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full border-2">
        <CardContent className="p-8 text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight">الصفحة غير موجودة</h1>
            <p className="text-muted-foreground">يبدو أنك طلبت صفحة غير متاحة أو تم تغيير رابطها.</p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={goBack} variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" /> رجوع
            </Button>
            <Link to={primaryHome}>
              <Button className="gap-2">
                <Home className="w-4 h-4" /> الرئيسية
              </Button>
            </Link>
            {isAuth && (
              <Link to={primaryDashboard}>
                <Button variant="secondary" className="gap-2">
                  <LayoutDashboard className="w-4 h-4" /> لوحة التحكم
                </Button>
              </Link>
            )}
            <Button onClick={() => window.location.reload()} variant="ghost" className="gap-2">
              <RefreshCw className="w-4 h-4" /> إعادة المحاولة
            </Button>
          </div>

          <div className="pt-4">
            <p className="text-sm mb-2 text-muted-foreground">روابط سريعة</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                { name: "عن المنصة", page: "About" },
                { name: "التجربة", page: "Demo" },
                { name: "الفواتير", page: "Invoices" },
                { name: "المدفوعات", page: "Payments" },
                { name: "العقود", page: "Contracts" },
                { name: "المشاريع", page: "Projects" },
              ].map((l) => (
                <Link key={l.page} to={createPageUrl(l.page)}>
                  <Button size="sm" variant="outline" className="gap-2">
                    <Compass className="w-3.5 h-3.5" /> {l.name}
                  </Button>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-2 text-xs text-muted-foreground flex items-center justify-center gap-2">
            <Search className="w-3.5 h-3.5" />
            جرّب البحث من قائمة التطبيقات أو استخدم شريط البحث داخل الواجهة.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}