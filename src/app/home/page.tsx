import { Suspense } from "react";
import type { Metadata } from "next";
import HomeLanding from "@/views/HomeLanding";
import { brandConfig } from "@/config/brand.config";
import { getCanonicalUrl } from "@/lib/seoUtils";

export const metadata: Metadata = {
  title: `${brandConfig.name} — Credit Card Expert`,
  description:
    `Expert credit card recommendations by ${brandConfig.name}. Discover India's best credit cards for rewards, travel, cashback, and lifestyle.`,
  robots: "index, follow",
  alternates: { canonical: getCanonicalUrl('/home') },
};

export default function HomePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeLanding />
    </Suspense>
  );
}
