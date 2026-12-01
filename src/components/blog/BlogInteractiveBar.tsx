"use client";

import { useState } from "react";
import { Check, MessageSquare, Share2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface BlogCommentItem {
  id: string;
  authorName: string;
  comment: string;
  createdAt: string;
}

export function BlogInteractiveBar({
  slug,
  title,
  initialComments,
}: {
  slug: string;
  title: string;
  initialComments: BlogCommentItem[];
}) {
  const { user, notify } = useStore();
  const [copied, setCopied] = useState(false);
  const [comments, setComments] = useState<BlogCommentItem[]>(initialComments);
  const [authorName, setAuthorName] = useState(user?.name || "");
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `/blog/${slug}`;

  async function copyUrl() {
    await navigator.clipboard.writeText(shareUrl).catch(() => {});
    setCopied(true);
    notify("Article link copied!");
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/blog/${slug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName, comment: commentText }),
      });
      const data = await res.json();
      if (res.ok && data.comment) {
        setComments((prev) => [data.comment, ...prev]);
        setCommentText("");
        notify("Comment posted!");
      } else {
        notify(data.error || "Could not post comment.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Social Share Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ececec] bg-[#f8f8f8] px-5 py-3.5 text-xs">
        <span className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-[#040404]">
          <Share2 className="h-3.5 w-3.5 text-[var(--primary-color)]" />
          Share This Article
        </span>
        <div className="flex flex-wrap gap-2">
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-[#dcdcdc] bg-white px-3 py-1.5 font-semibold text-[#040404] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
          >
            Facebook
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-[#dcdcdc] bg-white px-3 py-1.5 font-semibold text-[#040404] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
          >
            X / Twitter
          </a>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${title} ${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-[#dcdcdc] bg-white px-3 py-1.5 font-semibold text-[#040404] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={copyUrl}
            className="inline-flex items-center gap-1 rounded bg-[#040404] px-3 py-1.5 font-semibold text-white hover:bg-[var(--primary-color)]"
          >
            {copied && <Check className="h-3 w-3" />}
            {copied ? "Copied" : "Copy Link"}
          </button>
        </div>
      </div>

      {/* Comments Section */}
      <div className="border-t border-[#ececec] pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#040404]">
          <MessageSquare className="h-4 w-4 text-[var(--primary-color)]" />
          Reader Comments ({comments.length})
        </h3>

        <form
          onSubmit={handleComment}
          className="mb-6 space-y-3 rounded-xl border border-[#ececec] bg-[#fafafa] p-5"
        >
          <input
            type="text"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your Name *"
            className="h-10 w-full rounded-md border border-[#e0e0e0] bg-white px-3 text-sm sm:max-w-xs"
          />
          <textarea
            rows={3}
            required
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a thoughtful comment..."
            className="w-full rounded-md border border-[#e0e0e0] bg-white p-3 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
          >
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </form>

        {comments.length > 0 && (
          <div className="space-y-3">
            {comments.map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-[#ececec] bg-white p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-[#040404]">
                    {c.authorName}
                  </strong>
                  <span className="text-[11px] text-[#999999]">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#555555]">{c.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
