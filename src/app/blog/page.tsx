import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";

export const dynamic = "force-dynamic";

export default async function BlogListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "" } = await searchParams;
  const trimmedQ = q.trim();
  const trimmedCat = category.trim();

  const [allPublished, posts] = await Promise.all([
    prisma.blogPost.findMany({
      where: { isPublished: true },
      select: { category: true, title: true, slug: true, coverImage: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.blogPost.findMany({
      where: {
        isPublished: true,
        ...(trimmedCat ? { category: trimmedCat } : {}),
        ...(trimmedQ
          ? {
              OR: [
                { title: { contains: trimmedQ } },
                { excerpt: { contains: trimmedQ } },
                { category: { contains: trimmedQ } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const categoriesMap = new Map<string, number>();
  for (const item of allPublished) {
    categoriesMap.set(item.category, (categoriesMap.get(item.category) || 0) + 1);
  }
  const categories = [...categoriesMap.entries()];
  const recentPosts = allPublished.slice(0, 4);

  return (
    <StorefrontShell>
      <Breadcrumb title="Blog & Insights" />
      <section className="py-12">
        <div className="velora-container grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Articles Column */}
          <div className="lg:col-span-8">
            {(trimmedQ || trimmedCat) && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ececec] bg-[#f8f8f8] px-4 py-3 text-xs">
                <span>
                  Showing <strong>{posts.length}</strong> article(s)
                  {trimmedCat ? ` in "${trimmedCat}"` : ""}
                  {trimmedQ ? ` matching "${trimmedQ}"` : ""}
                </span>
                <Link
                  href="/blog"
                  className="font-semibold text-[var(--primary-color)] hover:underline"
                >
                  Clear Filter
                </Link>
              </div>
            )}

            {posts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-[#fafafa] p-12 text-center">
                <p className="text-base font-bold text-[#040404]">
                  No articles matched your search
                </p>
                <Link
                  href="/blog"
                  className="mt-3 inline-block text-xs font-semibold text-[var(--primary-color)] underline"
                >
                  View All Articles →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="group overflow-hidden rounded-lg border border-[#ececec] bg-white transition hover:shadow-md"
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block aspect-[16/10] overflow-hidden bg-[#f5f2ed]"
                    >
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <div className="p-6">
                      <Link
                        href={`/blog?category=${encodeURIComponent(post.category)}`}
                        className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-color)] hover:underline"
                      >
                        {post.category}
                      </Link>
                      <h2 className="mt-1.5 text-lg font-bold text-[#040404] transition group-hover:text-[var(--primary-color)]">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm text-[#686666]">
                        {post.excerpt}
                      </p>
                      <div className="mt-4 flex items-center justify-between text-xs text-[#999999]">
                        <span>By {post.authorName}</span>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="font-semibold text-[#040404] hover:text-[var(--primary-color)]"
                        >
                          Read more →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Blog Sidebar (Search, Categories, Popular) */}
          <aside className="space-y-6 lg:col-span-4">
            <form
              action="/blog"
              method="GET"
              className="rounded-xl border border-[#ececec] bg-[#f8f8f8] p-5"
            >
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
                Search Articles
              </h3>
              {trimmedCat && (
                <input type="hidden" name="category" value={trimmedCat} />
              )}
              <div className="flex gap-2">
                <input
                  type="search"
                  name="q"
                  defaultValue={trimmedQ}
                  placeholder="Search stories..."
                  className="h-10 flex-1 rounded-md border border-[#e0e0e0] bg-white px-3 text-xs focus:border-[var(--primary-color)] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search blog"
                  className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--primary-color)] text-white"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div className="rounded-xl border border-[#ececec] bg-white p-5">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
                Categories
              </h3>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <Link
                    href="/blog"
                    className={`flex items-center justify-between rounded px-2.5 py-2 font-semibold ${
                      !trimmedCat
                        ? "bg-[var(--primary-color)]/10 text-[var(--primary-color)]"
                        : "text-[#686666] hover:bg-[#f8f8f8]"
                    }`}
                  >
                    <span>All Articles</span>
                    <span>{allPublished.length}</span>
                  </Link>
                </li>
                {categories.map(([cat, count]) => (
                  <li key={cat}>
                    <Link
                      href={`/blog?category=${encodeURIComponent(cat)}`}
                      className={`flex items-center justify-between rounded px-2.5 py-2 font-semibold ${
                        trimmedCat === cat
                          ? "bg-[var(--primary-color)]/10 text-[var(--primary-color)]"
                          : "text-[#686666] hover:bg-[#f8f8f8]"
                      }`}
                    >
                      <span>{cat}</span>
                      <span>{count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#ececec] bg-white p-5">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#040404]">
                Recent Stories
              </h3>
              <div className="space-y-3">
                {recentPosts.map((rp) => (
                  <Link
                    key={rp.slug}
                    href={`/blog/${rp.slug}`}
                    className="group flex items-center gap-3"
                  >
                    <img
                      src={rp.coverImage}
                      alt={rp.title}
                      className="h-12 w-14 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#040404] group-hover:text-[var(--primary-color)]">
                        {rp.title}
                      </p>
                      <p className="text-[11px] text-[#999999]">
                        {new Date(rp.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </StorefrontShell>
  );
}
