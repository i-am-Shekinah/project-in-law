import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COMPANIONS, getCompanionBySlug } from "@/data/companions";
import { CompanionProfileView } from "@/components/companions/CompanionProfileView";

export function generateStaticParams() {
  return COMPANIONS.map((companion) => ({
    slug: companion.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const companion = getCompanionBySlug(slug);
  if (!companion) {
    return { title: "Companion Not Found" };
  }
  return {
    title: `${companion.name} — ${companion.occupation}`,
    description: companion.tagline,
  };
}

export default async function CompanionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const companion = getCompanionBySlug(slug);

  if (!companion) {
    notFound();
  }

  return <CompanionProfileView companion={companion} />;
}
