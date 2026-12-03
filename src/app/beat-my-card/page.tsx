import type { Metadata } from "next";
import BeatMyCard from "@/views/BeatMyCard";
import { getCanonicalUrl } from "@/lib/seoUtils";

export const metadata: Metadata = {
  robots: 'noindex, follow',
  alternates: { canonical: getCanonicalUrl('/beat-my-card') },
};

export default function BeatMyCardPage() {
  return <BeatMyCard />;
}
