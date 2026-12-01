import { getCategoryTree } from "@/lib/store-queries";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { QuickViewModal } from "./QuickViewModal";
import { MobileNav } from "./MobileNav";

export async function StorefrontShell({
  children,
  isHome = false,
}: {
  children: React.ReactNode;
  isHome?: boolean;
}) {
  const categories = await getCategoryTree();

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={categories} isHome={isHome} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <MobileNav categories={categories} />
    </div>
  );
}
