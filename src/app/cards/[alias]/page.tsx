import type { Metadata } from "next";
import CardDetails from "@/views/CardDetails";
import { getCanonicalUrl } from "@/lib/seoUtils";

interface Props {
  params: Promise<{ alias: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { alias } = await params;
  return {
    robots: 'noindex, follow',
    alternates: { canonical: getCanonicalUrl(`/cards/${encodeURIComponent(alias)}`) },
  };
}

export default function CardDetailsPage() {
  return <CardDetails />;
}
