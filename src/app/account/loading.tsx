import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicNavbar } from "@/components/layout/PublicNavbar";

export default function AccountLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <PublicNavbar />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-28 animate-pulse rounded-xl bg-neutral-soft" />
          <div className="h-64 animate-pulse rounded-xl bg-neutral-soft" />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
