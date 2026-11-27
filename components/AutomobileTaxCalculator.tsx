"use client";

import { useState } from "react";
import {
  AUTO_MONTHLY_RENT_CAP,
  checkPurchase,
  formatTry,
  splitMonthlyRent,
  splitOperatingExpense,
  type PurchaseKind,
} from "@/data/automobileTax2026";

export type AutoTab = "expense" | "rent" | "purchase";

const expensePresets = [10_000, 25_000, 50_000];
const rentPresets = [35_000, AUTO_MONTHLY_RENT_CAP, 70_000];
const purchasePresets = [1_200_000, 1_380_000, 2_600_000];

export function AutomobileTaxCalculator({
  tab,
  onTab,
}: {
  tab: AutoTab;
  onTab: (tab: AutoTab) => void;
}) {
  const [expense, setExpense] = useState("25000");
  const [rent, setRent] = useState("46000");
  const [price, setPrice] = useState("1380000");
  const [kind, setKind] = useState<PurchaseKind>("otv-kdv-gider");

  const expenseResult = splitOperatingExpense(expense);
  const rentResult = splitMonthlyRent(rent);
  const purchaseResult = checkPurchase(price, kind);
  const deductibleForSimulator = Math.round(expenseResult.deductible);

  return (
    <div id="otomobil-hesaplayici" className="scroll-mt-24 rounded-2xl border border-slate-700 bg-slate-900 p-5">
      <h2 className="font-serif text-2xl font-medium text-slate-50">Canlı gider ve KKEG simülatörü</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Tutarlar 2026’daki genel sınırlarla kıyaslanır. Sonuç, beyannameye yazılacak kesin tutar değildir.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3" role="tablist" aria-label="Hesap türü">
        <TabButton id="tab-expense" selected={tab === "expense"} onClick={() => onTab("expense")}>
          İşletme gideri %70 / %30
        </TabButton>
        <TabButton id="tab-rent" selected={tab === "rent"} onClick={() => onTab("rent")}>
          Aylık kira sınırı
        </TabButton>
        <TabButton id="tab-purchase" selected={tab === "purchase"} onClick={() => onTab("purchase")}>
          Alış ve amortisman
        </TabButton>
      </div>

      {tab === "expense" ? (
        <div role="tabpanel" aria-labelledby="tab-expense" className="mt-5 space-y-4">
          <MoneyField label="Yakıt, bakım, onarım veya sigorta tutarı" value={expense} onChange={setExpense} />
          <PresetRow values={expensePresets} current={expense} onPick={setExpense} />
          <SplitBar deductible={expenseResult.deductible} other={expenseResult.kkeg} deductibleLabel="Gider %70" otherLabel="KKEG %30" />
          <ResultLine label="Gider yazılabilir (%70)" value={formatTry(expenseResult.deductible)} />
          <ResultLine label="KKEG (%30)" value={formatTry(expenseResult.kkeg)} />
          <a
            href={`/?arac=${deductibleForSimulator}#hesaplayici`}
            className="inline-flex rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Gider yazılabilir tutarı vergi simülatörüne aktar
          </a>
        </div>
      ) : null}

      {tab === "rent" ? (
        <div role="tabpanel" aria-labelledby="tab-rent" className="mt-5 space-y-4">
          <MoneyField label="Aylık kira, KDV hariç" value={rent} onChange={setRent} />
          <PresetRow values={rentPresets} current={rent} onPick={setRent} />
          <SplitBar
            deductible={rentResult.deductible}
            other={rentResult.excess}
            deductibleLabel="Sınır içi"
            otherLabel="Aşan kısım"
          />
          <ResultLine label="Gider yazılabilir kira" value={formatTry(rentResult.deductible)} />
          <ResultLine label="KKEG aşan kira" value={formatTry(rentResult.excess)} />
          <p className="text-xs leading-relaxed text-slate-400">
            Üst sınır KDV hariç aylık {formatTry(AUTO_MONTHLY_RENT_CAP, 0)}. Aşan kira ve bu kısma isabet eden KDV kanunen kabul edilmeyen giderdir. MTV binek otomobilde genel kural olarak gider yazılmaz.
          </p>
        </div>
      ) : null}

      {tab === "purchase" ? (
        <div role="tabpanel" aria-labelledby="tab-purchase" className="mt-5 space-y-4">
          <label className="block text-sm text-slate-300">
            Alış tipi
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as PurchaseKind)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="otv-kdv-gider">Sıfır araç — ÖTV+KDV gider yazılan</option>
              <option value="maliyet-ikinci-el">Sıfır araç — vergi maliyete eklenen / ikinci el</option>
            </select>
          </label>
          <MoneyField
            label={kind === "otv-kdv-gider" ? "Kontrol edilecek tutar" : "İktisap bedeli"}
            value={price}
            onChange={setPrice}
          />
          <PresetRow values={purchasePresets} current={price} onPick={setPrice} />
          <p className="text-xs leading-relaxed text-slate-400">
            Sıfır araçta ÖTV+KDV tutarını 1.200.000 TL ile, vergiler hariç iktisap bedelini 1.380.000 TL ile ayrı kontrol edin. Tek kutu her iki tutarın toplamı değildir. Vergi maliyete eklendiyse veya araç ikinci else sınır 2.600.000 TL’dir.
          </p>
          <ul className="space-y-3">
            {purchaseResult.checks.map((check) => (
              <li key={check.id} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-slate-300">{check.label}</p>
                  {check.over ? (
                    <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300">
                      Sınır aşıldı
                    </span>
                  ) : (
                    <span className="rounded-full bg-teal-500/15 px-2.5 py-1 text-xs font-semibold text-teal-300">
                      Sınır içinde
                    </span>
                  )}
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full ${check.over ? "bg-rose-400" : "bg-amber-500"}`}
                    style={{ width: `${Math.min(100, check.cap === 0 ? 0 : (purchaseResult.amount / check.cap) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Sınır {formatTry(check.cap, 0)}
                  {check.over ? ` · Aşan ${formatTry(check.excess)}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function TabButton({
  id,
  selected,
  onClick,
  children,
}: {
  id: string;
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${selected ? "bg-amber-500 text-slate-950" : "border border-slate-700 text-slate-300 hover:border-amber-500/60"}`}
    >
      {children}
    </button>
  );
}

function MoneyField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm text-slate-300">
      {label}
      <input
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
      />
    </label>
  );
}

function PresetRow({
  values,
  current,
  onPick,
}: {
  values: readonly number[];
  current: string;
  onPick: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((value) => {
        const active = Number(current.replace(",", ".")) === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onPick(String(value))}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${active ? "bg-amber-500 text-slate-950" : "border border-slate-600 text-slate-200"}`}
          >
            {formatTry(value, 0)}
          </button>
        );
      })}
    </div>
  );
}

function SplitBar({
  deductible,
  other,
  deductibleLabel,
  otherLabel,
}: {
  deductible: number;
  other: number;
  deductibleLabel: string;
  otherLabel: string;
}) {
  const total = deductible + other;
  const width = total === 0 ? 0 : (deductible / total) * 100;
  return (
    <div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-700">
        <div className="h-full bg-amber-500" style={{ width: `${width}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-400">
        <span>{deductibleLabel}</span>
        <span>{otherLabel}</span>
      </div>
    </div>
  );
}

function ResultLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-800 py-2 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}
