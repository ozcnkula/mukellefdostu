"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy } from "lucide-react";
import { automobileCards } from "@/data/automobileTax2026";

export function AutomobileTaxCarousel({
  index,
  onIndex,
}: {
  index: number;
  onIndex: (index: number) => void;
}) {
  const [copied, setCopied] = useState(false);
  const startX = useRef(0);
  const regionRef = useRef<HTMLDivElement>(null);
  const count = automobileCards.length;
  const card = automobileCards[index] ?? automobileCards[0];

  useEffect(() => {
    const node = regionRef.current;
    if (!node) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select")) return;
      if (!node.contains(target instanceof Node ? target : null) && document.activeElement !== node) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onIndex(Math.min(count - 1, index + 1));
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onIndex(Math.max(0, index - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, index, onIndex]);

  async function copyLink() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      ref={regionRef}
      tabIndex={0}
      className="outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      aria-roledescription="carousel"
      aria-label="2026 binek otomobil gider kartları"
      onTouchStart={(event) => {
        startX.current = event.changedTouches[0]?.clientX ?? 0;
      }}
      onTouchEnd={(event) => {
        const delta = (event.changedTouches[0]?.clientX ?? 0) - startX.current;
        if (delta <= -48) onIndex(Math.min(count - 1, index + 1));
        if (delta >= 48) onIndex(Math.max(0, index - 1));
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-3 text-xs text-slate-400">
        <span>
          {index + 1}/{count}
        </span>
        <span>Kartları kaydırın veya okları kullanın</span>
      </div>
      <div className="relative">
        <button
          type="button"
          aria-label="Önceki kart"
          onClick={() => onIndex(Math.max(0, index - 1))}
          disabled={index === 0}
          className="absolute top-1/2 left-2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-slate-700 bg-slate-950 text-slate-100 disabled:opacity-30 sm:grid"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Sonraki kart"
          onClick={() => onIndex(Math.min(count - 1, index + 1))}
          disabled={index === count - 1}
          className="absolute top-1/2 right-2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-slate-700 bg-slate-950 text-slate-100 disabled:opacity-30 sm:grid"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <article className="min-h-80 rounded-2xl border border-slate-700 bg-slate-900 px-5 py-6 sm:px-16" aria-live="polite">
          <p className="text-xs font-semibold tracking-[0.16em] text-amber-500 uppercase">{card.kicker}</p>
          <h2 className="mt-3 font-serif text-2xl leading-tight font-medium text-balance text-slate-50 sm:text-3xl">{card.title}</h2>
          {card.highlights.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {card.highlights.map((item) => (
                <li key={item.value} className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-sm font-semibold text-amber-300">
                  {item.label}: {item.value}
                </li>
              ))}
            </ul>
          ) : null}
          {card.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-sm leading-relaxed text-slate-300">
              {paragraph}
            </p>
          ))}
          {"sources" in card && card.sources ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-100 transition hover:border-amber-500"
              >
                {copied ? <Check className="h-4 w-4 text-amber-400" /> : <Copy className="h-4 w-4" />}
                {copied ? "Bağlantı kopyalandı" : "Bağlantıyı Kopyala"}
              </button>
              <a href="/rehber#otomobil-gider-2026" className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-100 transition hover:border-amber-500">
                Mevzuat Köşesi
              </a>
              <a href="/#lead-form" className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400">
                Ön görüşme
              </a>
            </div>
          ) : null}
        </article>
      </div>
      <div className="mt-4 flex items-center gap-2" role="tablist" aria-label="Kart ilerlemesi">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full bg-amber-500" style={{ width: `${((index + 1) / count) * 100}%` }} />
        </div>
        {automobileCards.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={itemIndex === index}
            aria-label={`${itemIndex + 1}. kart`}
            onClick={() => onIndex(itemIndex)}
            className={`h-2.5 w-2.5 rounded-full ${itemIndex === index ? "bg-amber-500" : "bg-slate-600"}`}
          />
        ))}
      </div>
    </div>
  );
}
