import { desiRate } from "@/lib/desi-rates";

export type FulfillmentInput = {
  otherOrders: number;
  hbOrders: number;
  itemsPerOrder: number;
  returnRate: number;
  stock: number;
  desi: number;
  cargoOverride: number | null;
};

export type FulfillmentResult = {
  storage: number;
  hbCargo: number;
  exitHandling: number;
  returnCargo: number;
  returnHandling: number;
  monthly: number;
  yearly: number;
  cargoMissing: boolean;
};

function kurus(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function fulfillmentCost(input: FulfillmentInput): FulfillmentResult {
  const other = Math.max(0, input.otherOrders);
  const hb = Math.max(0, input.hbOrders);
  const items = Math.max(0, input.itemsPerOrder);
  const rate = Math.min(1, Math.max(0, input.returnRate));
  const stock = Math.max(0, input.stock);
  const desi = Math.max(0, input.desi);
  const over = desi > 40;
  const cargoMissing = over && input.cargoOverride === null;
  const prices = desiRate(desi, over ? input.cargoOverride : null);
  const extra = Math.max(0, items - 1);

  const storage = kurus(stock * prices.storage);
  const hbCargo = kurus(hb * prices.cargo);
  const exitHandling = kurus((other * items + hb * extra) * prices.handling);
  const returnCargo = kurus(hb * rate * prices.cargo);
  const returnHandling = kurus((other * rate * items + hb * rate * extra) * prices.handling);
  const monthly = kurus(storage + hbCargo + exitHandling + returnCargo + returnHandling);

  return {
    storage,
    hbCargo,
    exitHandling,
    returnCargo,
    returnHandling,
    monthly,
    yearly: kurus(monthly * 12),
    cargoMissing,
  };
}
