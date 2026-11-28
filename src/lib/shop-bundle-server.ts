import type { Prisma } from "@prisma/client";
import { SHOP_ITEMS, bundlePrice, getShopItem, unlockKey, type ShopBundle } from "@/lib/shop";

export class AlreadyOwned extends Error {}

// Caller must commit payment and unlocks in this same transaction.
export async function purchaseBundle(tx: Prisma.TransactionClient, userId: string, bundle: ShopBundle, pay: (price: number) => Promise<void>) {
  await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
  const unlocks = await tx.unlock.findMany({ where: { userId }, select: { key: true } });
  const keys = new Set(unlocks.map((u) => u.key));
  const owned = new Set(SHOP_ITEMS.filter((item) => keys.has(unlockKey(item))).map((item) => item.id));
  const { price, missing } = bundlePrice(bundle, owned);
  if (missing.length === 0) throw new AlreadyOwned();
  await pay(price);
  // Do not silently swallow conflicts: a competing single-item purchase must roll back payment.
  await tx.unlock.createMany({ data: missing.map((id) => ({ userId, key: unlockKey(getShopItem(id)!) })) });
}
