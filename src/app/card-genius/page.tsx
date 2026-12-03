import type { Metadata } from "next";
import CardGenius from "@/views/CardGenius";
import { getCanonicalUrl } from "@/lib/seoUtils";

export const metadata: Metadata = {
  robots: 'noindex, follow',
  alternates: { canonical: getCanonicalUrl('/card-genius') },
};

export default function CardGeniusPage() {
  return <CardGenius />;
}
