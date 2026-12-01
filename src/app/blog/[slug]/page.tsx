import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";
import { BlogInteractiveBar } from "@/components/blog/BlogInteractiveBar";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, coverImage: true },
  });
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: {
      comments: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!post) notFound();

  const related = await prisma.blogPost.findMany({
    where: { isPublished: true, id: { not: post.id } },
    take: 3,
    orderBy: { createdAt: "desc" },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    author: { "@type": "Person", name: post.authorName },
    datePublished: post.createdAt.toISOString(),
  };

  return (
    <StorefrontShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumb
        title={post.title}
        trail={[{ label: "Blog", href: "/blog" }]}
      />
      <article className="py-12">
        <div className="velora-container max-w-3xl space-y-8">
          <div>
            <div className="mb-4 flex items-center gap-3 text-xs text-[#686666]">
              <Link
                href={`/blog?category=${encodeURIComponent(post.category)}`}
                className="rounded bg-[#f3eee7] px-2.5 py-1 font-semibold text-[var(--primary-color)]"
              >
                {post.category}
              </Link>
              <span>By {post.authorName}</span>
              <span>·</span>
              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
            </div>

            <div className="mb-8 overflow-hidden rounded-xl bg-[#f5f2ed]">
              <img
                src={post.coverImage}
                alt={post.title}
                className="h-auto w-full object-cover"
              />
            </div>

            <div className="space-y-4 text-base leading-relaxed text-[#3a3a3a]">
              {post.content.split("\n\n").map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <BlogInteractiveBar
            slug={post.slug}
            title={post.title}
            initialComments={post.comments.map((c) => ({
              id: c.id,
              authorName: c.authorName,
              comment: c.comment,
              createdAt: c.createdAt.toISOString(),
            }))}
          />

          {related.length > 0 && (
            <div className="border-t border-[#ececec] pt-8">
              <h3 className="mb-4 text-lg font-bold text-[#040404]">
                More Stories
              </h3>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/blog/${item.slug}`}
                    className="group overflow-hidden rounded-lg border border-[#ececec] bg-white transition hover:shadow-sm"
                  >
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="h-32 w-full object-cover"
                    />
                    <div className="p-3">
                      <p className="text-[11px] font-semibold uppercase text-[var(--primary-color)]">
                        {item.category}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs font-bold text-[#040404] group-hover:text-[var(--primary-color)]">
                        {item.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-[#ececec] pt-6">
            <Link
              href="/blog"
              className="text-sm font-semibold text-[var(--primary-color)] hover:underline"
            >
              ← Back to all articles
            </Link>
          </div>
        </div>
      </article>
    </StorefrontShell>
  );
}
