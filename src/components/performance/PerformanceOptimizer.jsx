import React from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function PerformanceOptimizer({ prefetchPages = [] }) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    // Disabled entity prefetching here to avoid exceeding API rate limits.
    // DataPrefetcher handles user-scoped prefetch with throttling.
  }, [queryClient]);

  React.useEffect(() => {
    // Optimize images
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach(img => imageObserver.observe(img));

    return () => imageObserver.disconnect();
  }, []);

  React.useEffect(() => {
    // Prefetch pages on hover
    const links = document.querySelectorAll('a[href^="/"]');
    
    const handleMouseEnter = (e) => {
      const href = e.currentTarget.getAttribute('href');
      if (href && prefetchPages.includes(href)) {
        // Create invisible link and trigger prefetch (avoid duplicates)
        const exists = document.querySelector(`link[rel="prefetch"][href="${href}"]`);
        if (!exists) {
          const link = document.createElement('link');
          link.rel = 'prefetch';
          link.href = href;
          document.head.appendChild(link);
        }
      }
    };

    links.forEach(link => {
      link.addEventListener('mouseenter', handleMouseEnter);
    });

    return () => {
      links.forEach(link => {
        link.removeEventListener('mouseenter', handleMouseEnter);
      });
    };
  }, [prefetchPages]);

  return null;
}