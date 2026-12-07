import { NextResponse } from 'next/server';
import { isLeadTopic } from '@/lib/lead-topics';

function money(amount: number) {
  return `${Math.round(amount).toLocaleString("tr-TR")} TL`;
}

function amount(value: unknown, max: number) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > max) return null;
  return parsed;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';

    if (body.kind === "depo") {
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const monthly = amount(body.monthly, 1_000_000_000);
      const yearly = amount(body.yearly, 1_000_000_000);
      const desi = amount(body.desi, 500);
      if (!name || !phone || monthly === null || yearly === null || desi === null) {
        return NextResponse.json({ success: false, error: "Ad, telefon ve maliyet özeti gerekli." }, { status: 400 });
      }
      if (email && !email.includes("@")) {
        return NextResponse.json({ success: false, error: "E-posta adresini kontrol edin." }, { status: 400 });
      }
      const topic = [
        "Depolama ve kargo teklifi",
        `aylık ${money(monthly)}`,
        `yıllık ${money(yearly)}`,
        `desi ${desi}`,
        `diğer sipariş ${amount(body.otherOrders, 10_000_000) ?? 0}`,
        `HB/WEB ${amount(body.hbOrders, 10_000_000) ?? 0}`,
        `ürün/sipariş ${amount(body.itemsPerOrder, 1000) ?? 0}`,
        `iade %${amount(body.returnRate, 100) ?? 0}`,
        `stok ${amount(body.stock, 10_000_000) ?? 0}`,
        email ? `e-posta ${email}` : "",
      ].filter(Boolean).join(" | ");
      return deliverLead(name, phone, topic);
    }

    if (body.kind === "tecil") {
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const note = typeof body.note === "string" ? body.note.trim().slice(0, 280) : "";
      const debt = amount(body.debt, 1_000_000_000);
      const months = amount(body.months, 60);
      const rate = amount(body.rate, 100);
      const interest = amount(body.interest, 1_000_000_000);
      const total = amount(body.total, 1_000_000_000);
      if (!name || !phone || debt === null || months === null || months < 3 || rate === null || interest === null || total === null) {
        return NextResponse.json({ success: false, error: "Ad, telefon ve tecil özeti gerekli." }, { status: 400 });
      }
      if (email && !email.includes("@")) {
        return NextResponse.json({ success: false, error: "E-posta adresini kontrol edin." }, { status: 400 });
      }
      const topic = [
        "Tecil faizi planı",
        `borç ${money(debt)}`,
        `${months} ay`,
        `oran %${rate}`,
        `tecil faizi ${money(interest)}`,
        `toplam ödeme ${money(total)}`,
        email ? `e-posta ${email}` : "",
        note ? `not ${note}` : "",
      ].filter(Boolean).join(" | ");
      return deliverLead(name, phone, topic);
    }

    const topic = body.topic;

    if (!name || !phone || !isLeadTopic(topic)) {
      return NextResponse.json({ success: false, error: "Ad, telefon ve konu gerekli." }, { status: 400 });
    }

    return deliverLead(name, phone, topic);
  } catch {
    return NextResponse.json({ success: false, error: "Bir hata oluştu." }, { status: 500 });
  }
}

async function deliverLead(name: string, phone: string, topic: string) {
  const tarih = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date());

  const slackUrl = process.env.SLACK_WEBHOOK_URL;
  if (slackUrl) {
    const slackResponse = await fetch(slackUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `Yeni talep\nAd Soyad: ${name}\nTelefon: ${phone}\nNe istiyor: ${topic}\nTarih: ${tarih}`,
      }),
    });
    if (!slackResponse.ok) {
      return NextResponse.json({ success: false, error: "Talep gönderilemedi. Birkaç dakika sonra yeniden deneyin." }, { status: 500 });
    }
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    if (slackUrl) return NextResponse.json({ success: true, message: "Lead kaydedildi." });
    return NextResponse.json({ success: false, error: "Bir hata oluştu." }, { status: 500 });
  }

  const sheetResponse = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      "Ad Soyad": name,
      "Telefon": phone,
      "Ne istiyor": topic,
      "Tarih": tarih,
    }),
  });

  if (!sheetResponse.ok) {
    return NextResponse.json({ success: false, error: "Bir hata oluştu." }, { status: 500 });
  }

  return NextResponse.json({ success: true, message: "Lead kaydedildi." });
}
