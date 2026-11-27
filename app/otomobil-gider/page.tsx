import { AutomobileTaxSection } from "@/components/AutomobileTaxSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { automobileFaq, automobileFaqJsonLd } from "@/data/automobileTax2026";

export const metadata = {
  title: "Şirket otomobili gider ve KKEG | Mükellef Dostu",
  description:
    "2026’da binek otomobil yakıt, kira, ÖTV, KDV ve amortisman sınırları. %70 gider, %30 KKEG ayrımı ve canlı simülatör.",
};

export default function AutomobileTaxPage() {
  const jsonLd = automobileFaqJsonLd();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-semibold tracking-[0.16em] text-amber-500 uppercase">2026 Mevzuatı</p>
        <h1 className="mt-3 font-serif text-3xl leading-tight font-medium text-balance sm:text-4xl">
          Şirket Üzerine Otomobil Aldım, Bütün Giderleri Vergiden Düşebilir Miyim?
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">
          Beş soru, 2026 sınırları ve canlı gider / KKEG simülatörü. Karar destek amaçlıdır; mali müşavirlik yerine geçmez.
        </p>
      </section>
      <section className="mx-auto max-w-3xl px-4 pb-6 sm:px-6">
        <AutomobileTaxSection />
      </section>
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6" aria-labelledby="otomobil-sss">
        <h2 id="otomobil-sss" className="font-serif text-2xl font-medium">
          Beş soru, beş cevap
        </h2>
        <div className="mt-4 space-y-3">
          {automobileFaq.map((item) => (
            <article key={item.question} className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-4">
              <h3 className="text-base font-semibold text-slate-100">{item.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.answer}</p>
            </article>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
