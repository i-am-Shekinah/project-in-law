import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Badge } from "@/components/ui/badge";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const metadata: Metadata = {
  title: "Book a Christmas Boyfriend",
  description:
    "Configure a fictional Nigerian Christmas gentleman across our five-stage satirical booking concierge.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ companion?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <PublicNavbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <Badge variant="gold">Five-Stage Concierge • Fictional Simulation</Badge>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-emerald-deep sm:text-4xl">
              Configure Your Christmas Representation
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              Select a gentleman, occasion, Africa/Lagos schedule, and living-room protocol. Zero payment or personal contact details required.
            </p>
          </div>

          <BookingWizard preselectedSlug={params.companion} />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
