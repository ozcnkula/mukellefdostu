import { FulfillmentCalculator } from "@/components/FulfillmentCalculator";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = {
  title: "E-ticaret depolama ve kargo maliyeti | Mükellef Dostu",
  description: "Desiye göre aylık depolama, elleçleme ve kargo maliyetini hesaplayın. Yıllık gideri vergi simülatörüne aktarın.",
};

export default function FulfillmentPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <SiteHeader />
      <FulfillmentCalculator />
      <SiteFooter />
    </main>
  );
}
