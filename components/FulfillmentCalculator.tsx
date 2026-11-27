"use client";

import { useMemo, useState } from "react";
import { Calculator, Package, Send } from "lucide-react";
import { fulfillmentCost } from "@/lib/fulfillment-cost";

function money(amount: number) {
  return `${amount.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
}

function readNumber(value: string) {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function FulfillmentCalculator() {
  const [otherOrders, setOtherOrders] = useState("600");
  const [hbOrders, setHbOrders] = useState("60");
  const [itemsPerOrder, setItemsPerOrder] = useState("2");
  const [returnPercent, setReturnPercent] = useState("15");
  const [stock, setStock] = useState("1200");
  const [desi, setDesi] = useState("3");
  const [oversize, setOversize] = useState(false);
  const [cargoOverride, setCargoOverride] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  const desiValue = Math.max(0, readNumber(desi));
  const cargoValue = cargoOverride.trim() === "" ? null : Math.max(0, readNumber(cargoOverride));
  const result = useMemo(
    () =>
      fulfillmentCost({
        otherOrders: readNumber(otherOrders),
        hbOrders: readNumber(hbOrders),
        itemsPerOrder: readNumber(itemsPerOrder),
        returnRate: readNumber(returnPercent) / 100,
        stock: readNumber(stock),
        desi: oversize ? Math.max(41, desiValue) : Math.min(40, desiValue),
        cargoOverride: cargoValue,
      }),
    [otherOrders, hbOrders, itemsPerOrder, returnPercent, stock, desiValue, oversize, cargoValue],
  );

  const simulatorHref = `/?lojistik=${Math.round(result.yearly)}#hesaplayici`;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!consent) {
      setStatus("error");
      setMessage("İletişim bilgilerinin teklif için paylaşılmasını onaylayın.");
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "depo",
          name,
          phone,
          email,
          monthly: result.monthly,
          yearly: result.yearly,
          desi: oversize ? Math.max(41, desiValue) : Math.min(40, desiValue),
          otherOrders: readNumber(otherOrders),
          hbOrders: readNumber(hbOrders),
          itemsPerOrder: readNumber(itemsPerOrder),
          returnRate: readNumber(returnPercent),
          stock: readNumber(stock),
        }),
      });
      const data = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !data.success) {
        setStatus("error");
        setMessage(data.error || "Talep gönderilemedi. Birkaç dakika sonra yeniden deneyin.");
        return;
      }
      setStatus("sent");
      setMessage("Talebiniz iletildi. Dönüş, paylaştığınız iletişim bilgisi üzerinden yapılır.");
      setName("");
      setPhone("");
      setEmail("");
      setConsent(false);
    } catch {
      setStatus("error");
      setMessage("Talep gönderilemedi. Birkaç dakika sonra yeniden deneyin.");
    }
  }

  const lines = [
    ["Depolama", result.storage],
    ["HB & WEB kargo", result.hbCargo],
    ["Çıkış ilave ürün elleçleme", result.exitHandling],
    ["İade kargo", result.returnCargo],
    ["İade ilave ürün elleçleme", result.returnHandling],
  ] as const;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-800 bg-blue-950 px-3 py-1 text-xs font-medium text-blue-400">
        2026 Mevzuatına Göre Güncel Bilgiler
      </p>
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600/20 text-teal-400">
          <Package className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            E-Ticaret Depolama, Elleçleme ve Kargo Maliyeti
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
            Aylık depolama, HB ve web teslimat kargosu ile ilave ürün elleçlemesini desi tablosuna göre tahmin eder. Diğer platform kargosu kendi anlaşmanızda kaldığı için sıfırdır. Sonuç bağlayıcı tarife değildir; sarf malzemesi dahil değildir.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <Field label="Diğer platform aylık sipariş" value={otherOrders} onChange={setOtherOrders} />
          <Field label="HB ve web aylık sipariş" value={hbOrders} onChange={setHbOrders} />
          <Field label="Sipariş içi ortalama ürün sayısı" value={itemsPerOrder} onChange={setItemsPerOrder} step="0.1" />
          <Field label="Ortalama iade oranı %" value={returnPercent} onChange={setReturnPercent} max="100" />
          <Field label="Depodaki kalan stok adedi" value={stock} onChange={setStock} />
          <label className="block text-sm text-slate-300">
            Desi {oversize ? "(40 üstü)" : "(0–40)"}
            <input
              type="number"
              min={oversize ? 41 : 0}
              max={oversize ? 200 : 40}
              step="1"
              value={desi}
              onChange={(event) => setDesi(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
            />
          </label>
          <label className="flex items-start gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={oversize}
              onChange={(event) => {
                const next = event.target.checked;
                setOversize(next);
                setDesi(next ? "41" : "40");
              }}
              className="mt-0.5 accent-teal-500"
            />
            <span>40 desi üstü. Kargo birim fiyatını siz girin; depolama ve elleçleme tabloya desi başına eklenir.</span>
          </label>
          {oversize ? (
            <Field label="Kargo dahil birim fiyat (TL)" value={cargoOverride} onChange={setCargoOverride} step="0.01" />
          ) : null}
        </form>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Calculator className="h-4 w-4 text-teal-400" />
            Aylık maliyet
          </div>
          <dl className="space-y-2 text-sm">
            {lines.map(([label, amount]) => (
              <div key={label} className="flex items-center justify-between gap-3 border-b border-slate-800 py-2">
                <dt className="text-slate-400">{label}</dt>
                <dd className="font-medium text-white">{money(amount)}</dd>
              </div>
            ))}
          </dl>
          {result.cargoMissing ? (
            <p className="mt-3 text-xs text-amber-300">40 desi üstünde kargo satırları, birim fiyat girilene kadar sıfırdır.</p>
          ) : null}
          <div className="mt-4 space-y-2 rounded-xl border border-teal-800 bg-teal-950/40 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-teal-100">Aylık toplam</p>
              <p className="text-lg font-extrabold text-white">{money(result.monthly)}</p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-teal-100">Yıllık toplam gider</p>
              <p className="font-bold text-white">{money(result.yearly)}</p>
            </div>
          </div>
          <a
            href={simulatorHref}
            className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500"
          >
            Bu Gideri Vergi Simülatörüne Aktar
          </a>
          <ul className="mt-4 space-y-1 text-xs leading-relaxed text-slate-500">
            <li>Depolama, kalan stok adedi üzerinden aylık adet başınadır.</li>
            <li>HB ve web kargosu teslimat ve iade teslimat adediyle, kargo dahil birim fiyattan hesaplanır.</li>
            <li>Diğer platform çıkış ve iade ürünlerinin tamamı elleçlenir. HB ve webde ilk ürün kargoya dahildir; ilave ürün elleçlenir.</li>
          </ul>
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-lg font-bold text-white">Bu operasyon için teklif alın</h2>
        <p className="mt-1 text-sm text-slate-400">
          İletişim bilginizle birlikte aylık ve yıllık tahmini gider iletilir. Ücretsiz mali müşavirlik vaadi değildir.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <TextField label="Ad soyad" value={name} onChange={setName} required />
          <TextField label="Telefon" value={phone} onChange={setPhone} required type="tel" />
          <TextField label="E-posta" value={email} onChange={setEmail} type="email" />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Tahmini operasyon gideri: aylık {money(result.monthly)}, yıllık {money(result.yearly)}.
        </p>
        <label className="mt-3 flex items-start gap-3 text-xs leading-relaxed text-slate-300">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 accent-teal-500"
          />
          <span>
            mukellefdostu.com bir ön eşleştirme ve simülasyon platformudur. İletişim bilgilerimin ve bu maliyet özetinin teklif için ilgili iş ortağıyla paylaşılmasını kabul ediyorum.
          </span>
        </label>
        <button
          type="submit"
          disabled={status === "sending"}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {status === "sending" ? "Gönderiliyor" : "Teklif talebi gönder"}
        </button>
        {message ? (
          <p className={`mt-3 text-sm ${status === "error" ? "text-rose-300" : "text-teal-300"}`}>{message}</p>
        ) : null}
      </form>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  step = "1",
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  step?: string;
  max?: string;
}) {
  return (
    <label className="block text-sm text-slate-300">
      {label}
      <input
        type="number"
        min="0"
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <input
        required={required}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
      />
    </label>
  );
}
