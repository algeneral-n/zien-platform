import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Palette, Sun, Moon, Monitor } from "lucide-react";

export default function ThemeCustomizer() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const applyTheme = (newTheme) => {
    document.documentElement.classList.remove('light', 'dark');
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#1a1a1a';
      document.body.style.color = '#ffffff';
    } else {
      document.documentElement.classList.add('light');
      document.body.style.backgroundColor = '#ffffff';
      document.body.style.color = '#000000';
    }
    
    localStorage.setItem('theme', newTheme);
    setTheme(newTheme);
  };

  const themes = [
    { id: 'light', name: 'فاتح', icon: Sun, color: 'from-yellow-400 to-orange-500' },
    { id: 'dark', name: 'داكن', icon: Moon, color: 'from-indigo-600 to-purple-600' },
    { id: 'auto', name: 'تلقائي', icon: Monitor, color: 'from-blue-500 to-cyan-500' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-pink-600" />
          المظهر والثيم
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {themes.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => applyTheme(t.id)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  theme === t.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${t.color} mx-auto mb-2 flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm font-medium text-center">{t.name}</p>
              </button>
            );
          })}
        </div>

        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
          <p className="text-sm text-gray-700">
            💡 الثيم الداكن يوفر الطاقة ويقلل إجهاد العين في الإضاءة المنخفضة
          </p>
        </div>
      </CardContent>
    </Card>
  );
}