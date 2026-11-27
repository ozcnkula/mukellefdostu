export type DesiRate = {
  cargo: number;
  storage: number;
  handling: number;
};

/** 0–40 desi birim fiyatları, örnek hesaplama tablosundaki değerler. */
export const DESI_RATES: readonly DesiRate[] = [
  {
    "cargo": 99.9,
    "storage": 1.9895745644506981,
    "handling": 23.17414546206131
  },
  {
    "cargo": 99.9,
    "storage": 1.9895745644506981,
    "handling": 23.17414546206131
  },
  {
    "cargo": 101.44799590840204,
    "storage": 3.042322650549765,
    "handling": 25.073229070732655
  },
  {
    "cargo": 105.89282759512895,
    "storage": 4.659205977127042,
    "handling": 27.05833188153554
  },
  {
    "cargo": 114.64697368077556,
    "storage": 6.252197189739816,
    "handling": 28.90020625137643
  },
  {
    "cargo": 120.94295622479663,
    "storage": 7.914942205602093,
    "handling": 31.19845324557304
  },
  {
    "cargo": 127.57375363660398,
    "storage": 9.58852993668193,
    "handling": 33.796878565450875
  },
  {
    "cargo": 135.97881812255775,
    "storage": 11.279128291718449,
    "handling": 36.684209177790535
  },
  {
    "cargo": 154.44400701157184,
    "storage": 12.77733522565712,
    "handling": 39.379040721980765
  },
  {
    "cargo": 161.9550366236864,
    "storage": 14.3402123536473,
    "handling": 39.98411887602459
  },
  {
    "cargo": 185.1973396824374,
    "storage": 20.34169762248,
    "handling": 51.905656162750006
  },
  {
    "cargo": 193.46938210498035,
    "storage": 22.382670628079996,
    "handling": 52.81744507649999
  },
  {
    "cargo": 201.77458048802328,
    "storage": 24.423643633679998,
    "handling": 53.76238995074999
  },
  {
    "cargo": 210.11405118061379,
    "storage": 26.441939161439997,
    "handling": 54.740490785499986
  },
  {
    "cargo": 218.4855614846567,
    "storage": 28.482912167039995,
    "handling": 55.75174758075002
  },
  {
    "cargo": 226.89022774919965,
    "storage": 30.52388517264,
    "handling": 56.79616033650001
  },
  {
    "cargo": 235.34574430354016,
    "storage": 32.542180700399996,
    "handling": 57.890307033
  },
  {
    "cargo": 243.84987844958312,
    "storage": 34.583153706,
    "handling": 59.03418767024999
  },
  {
    "cargo": 252.38716855612603,
    "storage": 36.6241267116,
    "handling": 60.211224267999995
  },
  {
    "cargo": 260.97419260341894,
    "storage": 38.6650997172,
    "handling": 61.4379948065
  },
  {
    "cargo": 269.6120669405094,
    "storage": 40.68339524496,
    "handling": 62.71449928574998
  },
  {
    "cargo": 299.376145904426,
    "storage": 42.72436825056,
    "handling": 64.05731568599998
  },
  {
    "cargo": 308.91204538059003,
    "storage": 44.76534125615999,
    "handling": 65.44986602699998
  },
  {
    "cargo": 318.51537312680176,
    "storage": 46.78363678391999,
    "handling": 66.90872828900001
  },
  {
    "cargo": 329.81608257460545,
    "storage": 48.824609789520004,
    "handling": 68.41732449175001
  },
  {
    "cargo": 339.55091781376956,
    "storage": 50.86558279512,
    "handling": 70.00881059574999
  },
  {
    "cargo": 351.0185234131207,
    "storage": 52.883878322879994,
    "handling": 71.68318660099999
  },
  {
    "cargo": 360.90256047453477,
    "storage": 54.924851328479996,
    "handling": 73.42387452725
  },
  {
    "cargo": 370.8860654174489,
    "storage": 56.96582433407999,
    "handling": 75.26403033499997
  },
  {
    "cargo": 380.95246026161306,
    "storage": 59.006797339679984,
    "handling": 77.18707604399998
  },
  {
    "cargo": 392.7847814264643,
    "storage": 61.02509286744,
    "handling": 79.22616761475001
  },
  {
    "cargo": 449.2320850907875,
    "storage": 63.066065873039996,
    "handling": 81.36472706699999
  },
  {
    "cargo": 462.94414573998085,
    "storage": 65.10703887864,
    "handling": 83.63591036125001
  },
  {
    "cargo": 478.42213270986133,
    "storage": 67.1253344064,
    "handling": 86.02313951725
  },
  {
    "cargo": 494.0316271726943,
    "storage": 69.166307412,
    "handling": 88.54299251525003
  },
  {
    "cargo": 509.8069014380272,
    "storage": 71.20728041759999,
    "handling": 91.22862531574998
  },
  {
    "cargo": 524.0991913959704,
    "storage": 73.2482534232,
    "handling": 94.08003791875001
  },
  {
    "cargo": 540.2237195956009,
    "storage": 75.26654895095999,
    "handling": 97.11380830449997
  },
  {
    "cargo": 558.1948313190735,
    "storage": 77.30752195656,
    "handling": 100.34651445325
  },
  {
    "cargo": 574.7492706561563,
    "storage": 79.34849496215999,
    "handling": 103.81131232550001
  },
  {
    "cargo": 598.1485524855954,
    "storage": 81.36679048992,
    "handling": 107.52477990149998
  }
];

/** 40 desi üstü her ek desi için depolama ve elleçleme artışı. Kargo bu aralıkta elle girilir. */
export const DESI_OVERAGE = {
  storage: 2.01829552776,
  handling: 2.83483462275,
} as const;

export function desiRate(desi: number, cargoOverride: number | null): DesiRate {
  const whole = Math.max(0, desi);
  if (whole <= 40) {
    const row = DESI_RATES[Math.round(whole)] ?? DESI_RATES[0];
    return row;
  }
  const extra = whole - 40;
  const base = DESI_RATES[40];
  return {
    cargo: cargoOverride ?? 0,
    storage: base.storage + extra * DESI_OVERAGE.storage,
    handling: base.handling + extra * DESI_OVERAGE.handling,
  };
}
