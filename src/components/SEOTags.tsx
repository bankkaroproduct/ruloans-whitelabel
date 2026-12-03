'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { isWhitelabelDomain, isHomePage } from '@/lib/seoUtils';

export const SEOTags = () => {
  const pathname = usePathname();

  useEffect(() => {
    if (!isWhitelabelDomain()) return;

    // Canonical URLs come from each route's server metadata (see src/app/**/page.tsx);
    // this component only manages the robots tag.

    // noindex on all pages except homepage
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!isHomePage(pathname)) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = 'noindex, follow';
    } else {
      robotsMeta?.remove();
    }
  }, [pathname]);

  return null;
};
