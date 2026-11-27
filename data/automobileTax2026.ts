export const AUTO_EXPENSE_RATIO = 0.7;
export const AUTO_KKEG_RATIO = 0.3;
export const AUTO_OTV_KDV_EXPENSE_CAP = 1_200_000;
export const AUTO_ACQUISITION_EX_TAX_CAP = 1_380_000;
export const AUTO_ACQUISITION_WITH_TAX_CAP = 2_600_000;
export const AUTO_MONTHLY_RENT_CAP = 46_000;

export const AUTO_PAGE_PATH = "/otomobil-gider";

export type AutoHighlight = {
  label: string;
  value: string;
};

export type AutoCard = {
  id: string;
  kicker: string;
  title: string;
  paragraphs: readonly string[];
  highlights: readonly AutoHighlight[];
  points?: readonly string[];
  sources?: boolean;
};

export const automobileCards = [
  {
    id: "kapak",
    kicker: "5 Soru · 5 Cevap (2026 Sınırları)",
    title: "Şirket Üzerine Otomobil Aldım, Bütün Giderleri Vergiden Düşebilir Miyim?",
    paragraphs: [
      "Binek otomobilde yakıttan MTV’ye her satır aynı işlemi görmez. 2026 sınırları gider, KKEG ve amortismanı ayırır.",
      "Kartları kaydırın veya alttaki hesaplayıcıyı deneyin.",
    ],
    highlights: [],
  },
  {
    id: "gider",
    kicker: "Soru 1",
    title: "Yakıt, bakım, onarım ve sigorta giderleri",
    paragraphs: [
      "Binek otomobilin faaliyetle ilgili yakıt, bakım, onarım ve sigorta giderinde genel kural %70 gider, %30 kanunen kabul edilmeyen giderdir.",
      "İşletmeyle ilgisi kurulamayan veya belgesiz kısım bu oranın dışındadır. Oran, faturanın tamamını kendiliğinden indirilebilir yapmaz.",
    ],
    highlights: [
      { label: "Gider yazılabilir", value: "%70" },
      { label: "KKEG", value: "%30" },
    ],
  },
  {
    id: "kdv",
    kicker: "Soru 2",
    title: "Binek otomobil alışında KDV",
    paragraphs: [
      "Binek otomobil alımındaki KDV, genel kural olarak indirilmez (KDVK 30/b).",
      "İndirilemeyen vergi, şartlar oluştuğunda maliyete eklenebilir veya giderleştirilebilir. Bu seçim, aşağıdaki 2026 tutar sınırlarına bağlıdır ve fatura dökümüne göre ayrılır.",
    ],
    highlights: [{ label: "Genel kural", value: "İndirilmez (KDVK 30/b)" }],
  },
  {
    id: "sinir",
    kicker: "Soru 3",
    title: "2026 ÖTV, KDV ve amortisman sınırları",
    paragraphs: [
      "Doğrudan gider yazılabilecek ÖTV ve KDV toplamının üst sınırı 1.200.000 TL’dir.",
      "ÖTV ve KDV hariç amortismana esas iktisap bedelinin üst sınırı 1.380.000 TL’dir.",
      "Vergilerin maliyete eklendiği alımlarda ve ikinci el alımlarda amortismana esas üst sınır 2.600.000 TL’dir. Sınırı aşan kısım amortisman yoluyla da matrahtan düşülmez.",
    ],
    highlights: [
      { label: "ÖTV + KDV gider sınırı", value: "1.200.000 TL" },
      { label: "Vergisiz iktisap sınırı", value: "1.380.000 TL" },
      { label: "Maliyet veya ikinci el", value: "2.600.000 TL" },
    ],
  },
  {
    id: "kira",
    kicker: "Soru 4",
    title: "Kiralık araç gider sınırı ve MTV",
    paragraphs: [
      "2026’da binek otomobil kira giderinin üst sınırı, KDV hariç ayda 46.000 TL’dir. Aşan kira ve bu kısma isabet eden KDV kanunen kabul edilmeyen giderdir.",
      "Motorlu taşıtlar vergisi, binek otomobillerde genel kural olarak gider kabul edilmez (MTVK 14).",
    ],
    highlights: [
      { label: "Aylık kira sınırı", value: "46.000 TL" },
      { label: "MTV", value: "Gider değil (MTVK 14)" },
    ],
  },
  {
    id: "tercih",
    kicker: "Soru 5",
    title: "Satın alma mı, kiralama mı?",
    paragraphs: [
      "Tek bir doğru cevap yoktur. Kullanım süresi, finansman maliyeti, nakit akışı ve 2026 sınırları birlikte okunur.",
      "Kısa kullanım ve sınırın altında kalan kira, satın almanın amortisman ve vergi yükünden daha sade olabilir. Uzun kullanımda alış bedelinin sınır içinde kalan kısmı yıllara yayılır. Karar, bu sayfadaki örnekle değil dosyanızdaki fatura ve süreyle verilir.",
    ],
    highlights: [{ label: "Sonuç", value: "Tek bir doğru cevap yok" }],
  },
  {
    id: "dayanak",
    kicker: "Mevzuat",
    title: "Dayanaklar ve sınır",
    paragraphs: [
      "GVK 40/5 ve 40/7, KVK 11, KDVK 30/b ve 30/d, MTVK 14.",
      "Bu sayfa 2026 sınırlarıyla karar destek ve varsayımsal simülasyon amaçlıdır. Resmî mali müşavirlik veya hukuki danışmanlık yerine geçmez. Beyannameye yazılacak tutar, belgenize ve güncel tebliğe göre mali müşavirinizle netleşir.",
    ],
    highlights: [],
    sources: true,
  },
] as const satisfies readonly AutoCard[];

export type PurchaseKind = "otv-kdv-gider" | "maliyet-ikinci-el";

export type LimitCheck = {
  id: string;
  label: string;
  cap: number;
  excess: number;
  over: boolean;
};

export function parseMoney(value: unknown) {
  const raw = typeof value === "number" ? value : typeof value === "string" ? Number(value.trim().replace(",", ".")) : Number.NaN;
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return raw;
}

export function formatTry(value: number, digits = 2) {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toLocaleString("tr-TR", { minimumFractionDigits: digits, maximumFractionDigits: digits })} TL`;
}

function kurus(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function splitOperatingExpense(value: unknown) {
  const amount = parseMoney(value);
  const deductible = kurus(amount * AUTO_EXPENSE_RATIO);
  const kkeg = kurus(amount - deductible);
  return { amount, deductible, kkeg };
}

export function splitMonthlyRent(value: unknown) {
  const amount = parseMoney(value);
  const deductible = kurus(Math.min(amount, AUTO_MONTHLY_RENT_CAP));
  const excess = kurus(Math.max(0, amount - deductible));
  return { amount, deductible, excess, over: excess > 0 };
}

export function checkPurchase(value: unknown, kind: PurchaseKind): { amount: number; checks: LimitCheck[] } {
  const amount = parseMoney(value);
  const row = (id: string, label: string, cap: number): LimitCheck => {
    const excess = kurus(Math.max(0, amount - cap));
    return { id, label, cap, excess, over: excess > 0 };
  };
  if (kind === "maliyet-ikinci-el") {
    return {
      amount,
      checks: [row("with-tax", "Maliyete eklenen vergi veya ikinci el iktisap sınırı", AUTO_ACQUISITION_WITH_TAX_CAP)],
    };
  }
  return {
    amount,
    checks: [
      row("otv-kdv", "Doğrudan gider yazılabilecek ÖTV + KDV", AUTO_OTV_KDV_EXPENSE_CAP),
      row("ex-tax", "ÖTV ve KDV hariç amortismana esas iktisap bedeli", AUTO_ACQUISITION_EX_TAX_CAP),
    ],
  };
}

export const automobileFaq = automobileCards.slice(1, 6).map((card) => ({
  question: card.title,
  answer: card.paragraphs.join(" "),
}));

export function automobileFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: automobileFaq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
