import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { LayoutDashboard, Search, Settings, CheckCircle } from 'lucide-react';

export default function MobileBottomNavLite({ currentPage }) {
  const items = [
    { key: 'Dashboard', icon: LayoutDashboard, label: 'Home' },
    { key: 'Tasks', icon: CheckCircle, label: 'Tasks' },
    { key: 'Search', icon: Search, label: 'Search', to: createPageUrl('AdvancedSearch') },
    { key: 'Settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-t">
      <div className="max-w-4xl mx-auto grid grid-cols-4">
        {items.map((it) => {
          const active = currentPage === it.key;
          const to = it.to || createPageUrl(it.key);
          return (
            <Link key={it.key} to={to} className={`flex flex-col items-center py-2 text-xs ${active ? 'text-blue-600' : 'text-gray-600 dark:text-gray-300'}`}>
              <it.icon className={`w-5 h-5 ${active ? 'text-blue-600' : ''}`} />
              <span className="mt-1">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}