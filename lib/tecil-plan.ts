export const TECIL_RATES = [
  { id: "18", label: "Yıllık %18", detail: "Seri: B Sıra No: 21 özel kapsam / Aralık 2026", rate: 18 },
  { id: "29", label: "Yıllık %29", detail: "Güncel standart tecil faizi oranı — Kasım 2026", rate: 29 },
  { id: "39", label: "Yıllık %39", detail: "Önceki dönem oranı", rate: 39 },
] as const;

export type TecilRow = {
  no: number;
  due: string;
  principal: number;
  interest: number;
  payment: number;
  balance: number;
  months: number;
};

export type TecilPlan = {
  rows: TecilRow[];
  totalInterest: number;
  totalPayment: number;
  average: number;
};

function kurus(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function parseMoney(value: unknown) {
  const raw = typeof value === "number" ? value : typeof value === "string" ? Number(value.trim().replace(",", ".")) : Number.NaN;
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return raw;
}

export function formatTry(value: number) {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
}

export function formatDateTR(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return "—";
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function addMonths(iso: string, months: number) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const cursor = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0)).getUTCDate();
  const due = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), Math.min(day, lastDay)));
  const y = due.getUTCFullYear();
  const m = String(due.getUTCMonth() + 1).padStart(2, "0");
  const d = String(due.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Basit faiz: her taksidin anaparası, vadesine kadar geçen ay sayısıyla çarpılır. Bileşik faiz yoktur. */
export function tecilPlan(debtInput: unknown, monthInput: unknown, annualPercent: unknown, start: string): TecilPlan {
  const debt = kurus(parseMoney(debtInput));
  const months = Math.min(60, Math.max(3, Math.round(parseMoney(monthInput) || 3)));
  const rate = Math.max(0, parseMoney(annualPercent)) / 100;
  const share = kurus(debt / months);
  let remaining = debt;
  const rows: TecilRow[] = [];

  for (let index = 1; index <= months; index += 1) {
    const principal = index === months ? kurus(remaining) : share;
    const interest = kurus(principal * rate * (index / 12));
    remaining = kurus(remaining - principal);
    rows.push({
      no: index,
      due: addMonths(start, index),
      principal,
      interest,
      payment: kurus(principal + interest),
      balance: Math.max(0, remaining),
      months: index,
    });
  }

  const totalInterest = kurus(rows.reduce((sum, row) => sum + row.interest, 0));
  const totalPayment = kurus(debt + totalInterest);
  return {
    rows,
    totalInterest,
    totalPayment,
    average: months === 0 ? 0 : kurus(totalPayment / months),
  };
}

export function planToCsv(plan: TecilPlan) {
  const header = "Taksit;Vade;Anapara;Tecil Faizi;Taksit Tutarı;Kalan Bakiye";
  const lines = plan.rows.map((row) =>
    [row.no, formatDateTR(row.due), row.principal, row.interest, row.payment, row.balance].join(";"),
  );
  return [header, ...lines].join("\n");
}
