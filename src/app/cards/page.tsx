import { Suspense } from "react";
import type { Metadata } from "next";
import CardListing from "@/views/CardListing";
import { getCanonicalUrl } from "@/lib/seoUtils";

export const metadata: Metadata = {
  robots: 'noindex, follow',
  alternates: { canonical: getCanonicalUrl('/cards') },
};

export default function CardsPage() {
    return (
        <Suspense fallback={<div>Loading cards...</div>}>
            <CardListing />
        </Suspense>
    );
}
