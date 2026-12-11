"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listDictations } from "@/lib/api/dictation";
import type { PublicDictationSummary } from "@/types/api";

/**
 * The saved dictations, each a link to its page `/dictation/<slug>` (FR-95). The section is shown only when
 * there is at least one saved dictation: while loading, on error and when none is saved it renders
 * nothing.
 */
export function SavedDictations() {
  const [items, setItems] = useState<PublicDictationSummary[]>([]);

  useEffect(() => {
    let active = true;
    listDictations()
      .then((list) => {
        if (active) setItems(list);
      })
      .catch(() => {
        // The list is optional: on error it stays hidden.
      });
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section aria-label="Saved dictations" className="flex flex-col gap-3 pt-10">
      <h2 className="font-mono text-[12px] text-subtle">Saved dictations</h2>
      <ul className="flex flex-col divide-y divide-default border-y border-default">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`/dictation/${item.slug}`}
              className="block py-3 font-serif text-[19px] underline"
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
