import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function AppLibraryViewLite({ apps = [], onClose, user }) {
  const grouped = apps.reduce((acc, app) => {
    (acc[app.group] ||= []).push(app);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-[200]">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 overflow-y-auto p-6">
        <div className="mx-auto max-w-6xl">
          {Object.entries(grouped).map(([group, items]) => (
            <div key={group} className="mb-8">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{group}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((app, idx) => (
                  <Link key={idx} to={createPageUrl(app.page)} onClick={onClose} className="group">
                    <div className="rounded-2xl p-4 bg-white dark:bg-gray-800 border dark:border-white/10 shadow-sm hover:shadow-md transition-all">
                      <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${app.color} text-white flex items-center justify-center shadow-md mb-2`}>
                        {app.icon && <app.icon className="w-5 h-5" />}
                      </div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{app.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{app.page}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}