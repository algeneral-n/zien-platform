import React, { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";

const MapComponent = lazy(() => import('./EnhancedGoogleMap'));

export default function LazyMapLoader(props) {
  return (
    <Suspense
      fallback={
        <div className="h-[600px] flex items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl">
          <div className="text-center">
            <Loader2 className="w-16 h-16 text-[#00B4D8] animate-spin mx-auto mb-4" />
            <p className="text-gray-600 font-semibold">جاري تحميل الخريطة...</p>
            <p className="text-xs text-gray-500 mt-2">يرجى الانتظار</p>
          </div>
        </div>
      }
    >
      <MapComponent {...props} />
    </Suspense>
  );
}