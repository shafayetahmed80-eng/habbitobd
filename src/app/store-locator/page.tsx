import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";
import { StoreLocatorClient } from "@/components/StoreLocatorClient";

export const dynamic = "force-dynamic";

export default async function StoreLocatorPage() {
  const locations = await prisma.storeLocation.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <StorefrontShell>
      <Breadcrumb title="Store Locator" />
      <section className="py-12">
        <div className="velora-container">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary-color)]">
              Visit Our Showrooms
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#040404]">
              Experience Our Materials In Person
            </h2>
            <p className="mt-2 text-sm text-[#686666]">
              Explore handcrafted timber pieces, linen apparel, and skincare
              testers across our flagship locations.
            </p>
          </div>
          <StoreLocatorClient locations={locations} />
        </div>
      </section>
    </StorefrontShell>
  );
}
