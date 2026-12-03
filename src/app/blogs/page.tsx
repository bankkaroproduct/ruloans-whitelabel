import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import BlogsGrid from "@/components/BlogsGrid";
import { getCanonicalUrl } from "@/lib/seoUtils";

export const metadata: Metadata = {
  title: "Blog — Credit Card Tips, Travel Rewards & Financial Guides | BankKaro",
  description:
    "Expert articles on maximising credit card rewards, travel hacking, building credit, and making smarter financial decisions. Real strategies, real savings.",
  robots: 'noindex, follow',
  alternates: { canonical: getCanonicalUrl('/blogs') },
  openGraph: {
    title: "Blog — BankKaro",
    description: "Expert credit card tips, travel reward strategies, and financial guides.",
    type: "website",
  },
};

export default function BlogsPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />

      {/* Hero header */}
      <div className="pt-24 pb-10 px-4 bg-gradient-to-br from-[#f0f9ff] via-background to-background border-b border-border/40">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#FDECEE] text-black px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            Expert Insights
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-3 leading-tight">
            Real Stories. Real Strategies.
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl">
            Learn from people who've mastered credit card rewards, travel hacking, and smart financial decisions.
          </p>
        </div>
      </div>

      <BlogsGrid />
    </main>
  );
}
