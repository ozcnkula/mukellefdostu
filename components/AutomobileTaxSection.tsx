"use client";

import { useEffect, useState } from "react";
import { AutomobileTaxCalculator, type AutoTab } from "@/components/AutomobileTaxCalculator";
import { AutomobileTaxCarousel } from "@/components/AutomobileTaxCarousel";

export function AutomobileTaxSection() {
  const [card, setCard] = useState(0);
  const [tab, setTab] = useState<AutoTab>("expense");

  useEffect(() => {
    if (card === 3) setTab("purchase");
    if (card === 4) setTab("rent");
  }, [card]);

  useEffect(() => {
    if (card !== 3 && card !== 4) return;
    const id = card === 3 ? "tab-purchase" : "tab-rent";
    document.getElementById("otomobil-hesaplayici")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById(id)?.focus({ preventScroll: true });
  }, [card]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <AutomobileTaxCarousel index={card} onIndex={setCard} />
      <AutomobileTaxCalculator tab={tab} onTab={setTab} />
      <p className="text-sm leading-relaxed text-slate-400">
        Satın alma ve kiralama aynı dosyada tek cevaba inmez. Kullanım süresi ve nakit planını{" "}
        <a href="/#hesaplayici" className="font-medium text-amber-400 underline decoration-amber-500/50 underline-offset-2">
          vergi simülatöründe
        </a>{" "}
        görün, kararı{" "}
        <a href="/#lead-form" className="font-medium text-amber-400 underline decoration-amber-500/50 underline-offset-2">
          ön görüşmede
        </a>{" "}
        netleştirin.
      </p>
    </div>
  );
}
