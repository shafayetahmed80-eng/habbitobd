import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";
import { GalleryLightboxClient } from "@/components/GalleryLightboxClient";

export const dynamic = "force-dynamic";

export default async function GalleriesPage() {
  const items = await prisma.galleryPost.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <StorefrontShell>
      <Breadcrumb title="Lookbook & Galleries" />
      <section className="py-12">
        <div className="velora-container">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-2xl font-bold text-[#040404]">
              Studio Lookbook &amp; Craft Interiors
            </h2>
            <p className="mt-1.5 text-sm text-[#686666]">
              Click any photograph to view full-resolution craft styling and jump
              directly to featured pieces.
            </p>
          </div>

          <GalleryLightboxClient items={items} />
        </div>
      </section>
    </StorefrontShell>
  );
}
