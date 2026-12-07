"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { Copy, Printer, Send } from "lucide-react";
import { TECIL_RATES, formatDateTR, formatTry, planToCsv, tecilPlan, todayISO } from "@/lib/tecil-plan";

const PRESETS = [100_000, 250_000, 500_000, 1_000_000];

export function TecilCalculator() {
  const [debt, setDebt] = useState("100000");
  const [months, setMonths] = useState(12);
  const [start, setStart] = useState("");
  const [rateId, setRateId] = useState<"18" | "29" | "39" | "custom">("29");
  const [customRate, setCustomRate] = useState("24");
  const [compareRate, setCompareRate] = useState("");
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  useLayoutEffect(() => {
    setStart((current) => current || todayISO());
  }, []);

  const annual = rateId === "custom" ? Number(customRate.replace(",", ".")) : Number(rateId);
  const safeRate = Number.isFinite(annual) && annual >= 0 ? annual : 0;
  const plan = useMemo(() => tecilPlan(debt, months, safeRate, start), [debt, months, safeRate, start]);
  const comparison = useMemo(() => {
    const alt = Number(compareRate.replace(",", "."));
    if (!Number.isFinite(alt) || alt < 0 || compareRate.trim() === "") return null;
    return tecilPlan(debt, months, alt, start);
  }, [compareRate, debt, months, start]);

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(planToCsv(plan));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setStatus("error");
      setMessage("Ad soyad ve telefon gerekli.");
      return;
    }
    if (!consent) {
      setStatus("error");
      setMessage("İletişim bilgilerinin paylaşılmasını onaylayın.");
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "tecil",
          name,
          phone,
          email,
          note,
          debt: Number(debt.replace(",", ".")) || 0,
          months,
          rate: safeRate,
          interest: plan.totalInterest,
          total: plan.totalPayment,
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
      setNote("");
      setConsent(false);
    } catch {
      setStatus("error");
      setMessage("Talep gönderilemedi. Birkaç dakika sonra yeniden deneyin.");
    }
  }

  return (
    <div className="mx-auto min-w-0 max-w-6xl space-y-6">
      <form className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5 lg:grid-cols-2">
        <label className="block text-sm text-slate-300">
          Tecil edilecek toplam borç (TL)
          <input
            inputMode="decimal"
            value={debt}
            onChange={(event) => setDebt(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap content-end gap-2">
          {PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setDebt(String(value))}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${Number(debt.replace(",", ".")) === value ? "bg-amber-500 text-slate-950" : "border border-slate-600 text-slate-200"}`}
            >
              {formatTry(value)}
            </button>
          ))}
        </div>
        <div className="text-sm text-slate-300">
          <div className="flex items-center justify-between gap-3">
            <span>Taksit sayısı (ay)</span>
            <input
              type="number"
              min={3}
              max={60}
              value={months}
              onChange={(event) => setMonths(Math.min(60, Math.max(3, Number(event.target.value) || 3)))}
              className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-right text-sm text-white focus:border-amber-500 focus:outline-none"
            />
          </div>
          <input
            type="range"
            min={3}
            max={60}
            value={months}
            onChange={(event) => setMonths(Number(event.target.value))}
            className="mt-3 w-full accent-amber-500"
            aria-label="Taksit sayısı"
          />
          <p className="mt-1 text-xs text-slate-500">3 ile 60 ay. İlk taksit bir ay sonra başlar.</p>
        </div>
        <label className="block text-sm text-slate-300">
          Başlangıç tarihi
          <input
            type="date"
            value={start}
            onChange={(event) => setStart(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
          />
        </label>
        <fieldset className="lg:col-span-2">
          <legend className="text-sm text-slate-300">Yıllık tecil faizi oranı</legend>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TECIL_RATES.map((item) => (
              <label key={item.id} className={`rounded-xl border px-3 py-2 text-sm ${rateId === item.id ? "border-amber-500 bg-amber-500/10" : "border-slate-700"}`}>
                <span className="flex items-start gap-2">
                  <input
                    type="radio"
                    name="tecil-oran"
                    checked={rateId === item.id}
                    onChange={() => setRateId(item.id)}
                    className="mt-1 accent-amber-500"
                  />
                  <span>
                    <span className="block font-semibold text-white">{item.label}</span>
                    <span className="block text-xs text-slate-400">{item.detail}</span>
                  </span>
                </span>
              </label>
            ))}
            <label className={`rounded-xl border px-3 py-2 text-sm ${rateId === "custom" ? "border-amber-500 bg-amber-500/10" : "border-slate-700"}`}>
              <span className="flex items-start gap-2">
                <input
                  type="radio"
                  name="tecil-oran"
                  checked={rateId === "custom"}
                  onChange={() => setRateId("custom")}
                  className="mt-1 accent-amber-500"
                />
                <span className="block w-full">
                  <span className="block font-semibold text-white">Özel oran (%)</span>
                  <input
                    inputMode="decimal"
                    value={customRate}
                    onFocus={() => setRateId("custom")}
                    onChange={(event) => setCustomRate(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </span>
              </span>
            </label>
          </div>
        </fieldset>
      </form>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Plan özeti">
        <Summary label="Toplam tecil faizi" value={formatTry(plan.totalInterest)} />
        <Summary label="Toplam ödenecek tutar" value={formatTry(plan.totalPayment)} />
        <Summary label="Aylık ortalama taksit" value={formatTry(plan.average)} />
      </section>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copyPlan} className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-100">
          <Copy className="h-4 w-4" />
          {copied ? "Plan kopyalandı" : "CSV / Planı Kopyala"}
        </button>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-100">
          <Printer className="h-4 w-4" />
          Yazdır / Özet Al
        </button>
      </div>

      <p className="text-xs leading-relaxed text-slate-400">
        Faiz basit faizdir: taksit anaparası × yıllık oran × (vadeye kadar ay / 12). Bileşik faiz uygulanmaz. Anapara taksitlere eşit bölünür; son taksit kuruş farkını alır.
      </p>

      <div className="hidden overflow-x-auto rounded-2xl border border-slate-800 md:block">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              {["Taksit", "Vade", "Anapara", "Tecil faizi", "Taksit tutarı", "Kalan bakiye"].map((heading) => (
                <th key={heading} className="px-3 py-2 font-medium">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {plan.rows.map((row) => (
              <tr key={row.no} className="border-t border-slate-800">
                <td className="px-3 py-2">{row.no}</td>
                <td className="px-3 py-2">{formatDateTR(row.due)}</td>
                <td className="px-3 py-2">{formatTry(row.principal)}</td>
                <td className="px-3 py-2">{formatTry(row.interest)}</td>
                <td className="px-3 py-2 font-medium text-white">{formatTry(row.payment)}</td>
                <td className="px-3 py-2">{formatTry(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ol className="space-y-2 md:hidden">
        {plan.rows.map((row) => (
          <li key={row.no} className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold text-white">{row.no}. taksit</p>
              <p className="text-slate-300">{formatDateTR(row.due)}</p>
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-400">
              <div className="flex justify-between gap-2"><dt>Anapara</dt><dd className="text-slate-200">{formatTry(row.principal)}</dd></div>
              <div className="flex justify-between gap-2"><dt>Faiz</dt><dd className="text-slate-200">{formatTry(row.interest)}</dd></div>
              <div className="flex justify-between gap-2"><dt>Taksit</dt><dd className="text-white">{formatTry(row.payment)}</dd></div>
              <div className="flex justify-between gap-2"><dt>Kalan</dt><dd className="text-slate-200">{formatTry(row.balance)}</dd></div>
            </dl>
          </li>
        ))}
      </ol>

      <aside className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-sm leading-relaxed text-slate-300">
        <p className="font-semibold text-white">Gecikme zammı ve alternatif faiz</p>
        <p className="mt-2">
          Tecil, borcu vade takvimine yayar. Gecikme zammı ayrı bir oran ve işleyişle, ödenmeyen kamu alacağına uygulanır; bu kutu onun resmî hesabı değildir. Aşağıya yıllık bir kredi veya karşılaştırma oranı yazarsanız, aynı basit faiz yöntemiyle toplam farkı görürsünüz.
        </p>
        <label className="mt-3 block text-xs text-slate-400">
          Karşılaştırma yıllık oranı (%)
          <input
            inputMode="decimal"
            value={compareRate}
            onChange={(event) => setCompareRate(event.target.value)}
            placeholder="Boş bırakılabilir"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
          />
        </label>
        {comparison ? (
          <p className="mt-3 text-amber-200">
            Bu oranla toplam faiz {formatTry(comparison.totalInterest)}. Seçili tecil planına göre fark {formatTry(Math.abs(comparison.totalInterest - plan.totalInterest))}.
          </p>
        ) : null}
        <p className="mt-3 text-xs text-slate-400">
          Tecil faizi ve gecikme zammı, gelir ve kurumlar vergisi matrahında gider yazılmaz.
        </p>
      </aside>

      <form onSubmit={submit} className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
        <h2 className="text-lg font-bold text-white">Bu hesaplama için mali müşavir / uzman desteği al</h2>
        <p className="mt-1 text-sm text-slate-400">
          Ön görüşme talebidir. Kesin taksit ve teminat kararı vergi dairesi veya SGK incelemesiyle oluşur. Bu form mali müşavirlik sözleşmesi kurmaz.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Ad soyad" value={name} onChange={setName} required />
          <Field label="Telefon" value={phone} onChange={setPhone} required type="tel" />
          <Field label="E-posta" value={email} onChange={setEmail} type="email" />
          <Field label="Not (opsiyonel)" value={note} onChange={setNote} />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Borç {formatTry(Number(debt.replace(",", ".")) || 0)} · {months} ay · oran %{safeRate} · tecil faizi {formatTry(plan.totalInterest)} · toplam {formatTry(plan.totalPayment)}
        </p>
        <label className="mt-3 flex items-start gap-3 text-xs leading-relaxed text-slate-300">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-amber-500" />
          <span>İletişim bilgilerimin ve bu tecil özetinin ön görüşme için ilgili iş ortağıyla paylaşılmasını kabul ediyorum.</span>
        </label>
        <button type="submit" disabled={status === "sending"} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          <Send className="h-4 w-4" />
          {status === "sending" ? "Gönderiliyor" : "Destek talebi gönder"}
        </button>
        {message ? <p className={`mt-3 text-sm ${status === "error" ? "text-rose-300" : "text-teal-300"}`}>{message}</p> : null}
      </form>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-teal-800 bg-teal-950/40 px-4 py-3">
      <p className="text-xs text-teal-100">{label}</p>
      <p className="mt-1 text-lg font-extrabold text-white">{value}</p>
    </div>
  );
}

function Field({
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
        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
      />
    </label>
  );
}
