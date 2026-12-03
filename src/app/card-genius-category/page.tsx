import type { Metadata } from "next";
import CardGeniusCategory from "@/views/CardGeniusCategory";
import { getCanonicalUrl } from "@/lib/seoUtils";

export const metadata: Metadata = {
  robots: 'noindex, follow',
  alternates: { canonical: getCanonicalUrl('/card-genius-category') },
};

export default function CardGeniusCategoryPage() {
  return <CardGeniusCategory />;
}
