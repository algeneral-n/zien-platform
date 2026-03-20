import React, { useEffect } from "react";

export default function PWAManager() {
  useEffect(() => {
    // Note: Service Worker registration is disabled because blob: URLs are not supported
    // In a production environment, you would serve a static service-worker.js file
    
    // PWA meta tags only (without service worker)
    const initPWAMetaTags = () => {
      try {
        // Add to home screen meta tags
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) {
          viewport.setAttribute('content', 
            'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
          );
        }

        // Add apple specific meta tags
        const appleMetas = [
          { name: 'apple-mobile-web-app-capable', content: 'yes' },
          { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
          { name: 'apple-mobile-web-app-title', content: 'ZIEN' },
          { name: 'mobile-web-app-capable', content: 'yes' },
          { name: 'theme-color', content: '#00B4D8' },
          { name: 'google', content: 'notranslate' }
        ];

        // Prevent auto-translation extensions from mutating the DOM structure
        if (document?.documentElement) {
          document.documentElement.setAttribute('translate', 'no');
          document.documentElement.classList.add('notranslate');
        }

        // Add apple touch icons
        const appleTouchIconSizes = ['180x180', '167x167', '152x152', '120x120'];
        appleTouchIconSizes.forEach(size => {
          let iconLink = document.querySelector(`link[rel="apple-touch-icon"][sizes="${size}"]`);
          if (!iconLink) {
            iconLink = document.createElement('link');
            iconLink.rel = 'apple-touch-icon';
            iconLink.sizes = size;
            iconLink.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' rx='40' fill='%2300B4D8'/%3E%3Ctext x='100' y='130' font-size='100' font-weight='bold' text-anchor='middle' fill='white' font-family='Arial'%3EZ%3C/text%3E%3C/svg%3E`;
            document.head.appendChild(iconLink);
          }
        });

        appleMetas.forEach(meta => {
          let element = document.querySelector(`meta[name="${meta.name}"]`);
          if (!element) {
            element = document.createElement('meta');
            element.name = meta.name;
            element.content = meta.content;
            document.head.appendChild(element);
          }
        });

        // Add manifest link
        let manifestLink = document.querySelector('link[rel="manifest"]');
        if (!manifestLink) {
          manifestLink = document.createElement('link');
          manifestLink.rel = 'manifest';
          manifestLink.href = createManifestDataUrl();
          document.head.appendChild(manifestLink);
        }

        console.log('[PWA] Meta tags initialized (Service Worker disabled)');
      } catch (error) {
        console.error('[PWA] Meta tags initialization failed:', error);
      }
    };

    // Initialize on load
    if (document.readyState === 'loading') {
      window.addEventListener('load', initPWAMetaTags);
    } else {
      initPWAMetaTags();
    }

    // Handle app install
    window.addEventListener('appinstalled', () => {
      console.log('[PWA] App installed successfully');
      localStorage.setItem('pwa-installed', 'true');
    });

    return () => {
      window.removeEventListener('load', initPWAMetaTags);
    };
  }, []);

  const createManifestDataUrl = () => {
    const manifest = {
      name: "منصة ZIEN - النظام الذكي لإدارة الأعمال",
      short_name: "ZIEN",
      description: "مركز القيادة الرقمي الشامل لإدارة أعمالك بذكاء وكفاءة",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#00B4D8",
      orientation: "portrait-primary",
      dir: "rtl",
      lang: "ar",
      categories: ["business", "productivity", "finance"],
      icons: [
        {
          src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' rx='40' fill='%2300B4D8'/%3E%3Ctext x='100' y='130' font-size='100' font-weight='bold' text-anchor='middle' fill='white' font-family='Arial'%3EZ%3C/text%3E%3C/svg%3E",
          sizes: "192x192",
          type: "image/svg+xml",
          purpose: "any"
        },
        {
          src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' rx='40' fill='%2300B4D8'/%3E%3Ctext x='100' y='130' font-size='100' font-weight='bold' text-anchor='middle' fill='white' font-family='Arial'%3EZ%3C/text%3E%3C/svg%3E",
          sizes: "512x512",
          type: "image/svg+xml",
          purpose: "maskable"
        }
      ],
      shortcuts: [
        {
          name: "لوحة التحكم",
          url: "/",
          icons: [{ src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2300B4D8'%3E%3Cpath d='M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z'/%3E%3C/svg%3E", sizes: "96x96" }]
        },
        {
          name: "الفواتير",
          url: "/Invoices",
          icons: [{ src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2300B4D8'%3E%3Cpath d='M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6z'/%3E%3C/svg%3E", sizes: "96x96" }]
        }
      ]
    };

    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
    return URL.createObjectURL(blob);
  };

  return null; // This component doesn't render anything
}