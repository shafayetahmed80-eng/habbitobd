import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FaqsClient } from "@/components/FaqsClient";

export const dynamic = "force-dynamic";

export default async function FaqsPage() {
  const faqs = await prisma.faqItem.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <StorefrontShell>
      <Breadcrumb title="Frequently Asked Questions" />
      <section className="py-12">
        <div className="velora-container max-w-3xl">
          <FaqsClient faqs={faqs} />
        </div>
      </section>
    </StorefrontShell>
  );
}
