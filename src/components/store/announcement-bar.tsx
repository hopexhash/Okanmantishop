"use client";

import Link from "@/i18n/link";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";

export function AnnouncementBar({ messages, link }: { messages: string[]; link: string }) {
  const t = useT();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % messages.length), 4500);
    return () => clearInterval(t);
  }, [messages.length]);
  const content = (
    <span key={i} className="inline-flex items-center gap-3 animate-fade-in">
      <span className="h-1.5 w-1.5 rounded-full bg-red" aria-hidden />
      {messages[i]}
    </span>
  );
  return (
    <div className="bg-ink text-white" role="region" aria-label={t("common.announcement")}>
      <div className="container-x flex h-9 items-center justify-center text-[0.72rem] font-semibold tracking-[0.18em] uppercase">
        {link ? (
          <Link href={link} className="hover:opacity-80 transition-opacity" aria-live="polite">
            {content}
          </Link>
        ) : (
          <p aria-live="polite">{content}</p>
        )}
      </div>
    </div>
  );
}
