"use client";

import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import type { TranslationKey } from "@/lib/i18n";

export function HomeSectionHeading({
  titleKey,
  accentKey,
  linkHref,
  linkKey,
  centered = false,
  subtitleKey,
  subtitleStatic,
}: {
  titleKey?: TranslationKey;
  accentKey?: TranslationKey;
  linkHref?: string;
  linkKey?: TranslationKey;
  centered?: boolean;
  subtitleKey?: TranslationKey;
  subtitleStatic?: string;
}) {
  const { t } = useStore();

  if (centered && subtitleKey && subtitleStatic) {
    return (
      <div className="mb-8 text-center">
        <p className="text-base font-medium text-[var(--primary-color)]">
          {t(subtitleKey)}
        </p>
        <h2 className="mt-1 text-3xl font-bold text-[#040404]">
          {subtitleStatic}
        </h2>
      </div>
    );
  }

  return (
    <div className="mb-8 flex items-center justify-between">
      <h2 className="text-2xl font-semibold text-[#040404]">
        {titleKey ? t(titleKey) : ""}{" "}
        {accentKey && (
          <span className="font-light text-[var(--primary-color)]">
            {t(accentKey)}
          </span>
        )}
      </h2>
      {linkHref && linkKey && (
        <Link
          href={linkHref}
          className="text-sm font-medium text-[#686666] underline underline-offset-4 hover:text-[#040404]"
        >
          {t(linkKey)}
        </Link>
      )}
    </div>
  );
}
