import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TecilCalculator } from "@/components/TecilCalculator";

export const metadata = {
  title: "6183 tecil faizi ve taksit planı | Mükellef Dostu",
  description:
    "6183 sayılı Kanun tecil faizini ve taksit ödeme planını 2026 oranlarıyla ön simülasyon olarak hesaplayın.",
};

export default function TecilPage() {
  return (
    <main className="min-h-screen min-w-0 bg-slate-950 text-slate-100">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="mb-3 inline-flex rounded-full border border-blue-800 bg-blue-950 px-3 py-1 text-xs font-medium text-blue-400">
          2026 Mevzuatına Göre Güncel Bilgiler
        </p>
        <h1 className="max-w-3xl text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
          6183 Sayılı Kanun Tecil Faizi ve Taksit Ödeme Planı
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
          Borcu, seçtiğiniz ay sayısına ve yıllık tecil oranına göre taksite böler. Sonuç bilgilendirme ve ön simülasyondur. Kesin tutar, taksit sayısı ve teminat, vergi dairesi veya SGK başvurusundaki koşul incelemesinden sonra belirlenir.
        </p>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <TecilCalculator />
      </section>
      <SiteFooter />
    </main>
  );
}
