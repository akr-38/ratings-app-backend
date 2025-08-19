import { PrismaClient } from "../generated/prisma/index.js";

const prisma = new PrismaClient();

async function main() {
  // Fetch the four store owners in order
  const storeOwners = await prisma.user.findMany({
    where: { role: "store_owner" },
    orderBy: { id: "asc" }, // ensures predictable order
    take: 4,
  });

  if (storeOwners.length < 4) {
    throw new Error("Not enough store owners in the database. At least 4 required.");
  }

  // Fetch the first four stores in order
  const stores = await prisma.store.findMany({
    orderBy: { id: "asc" },
    take: 4,
  });

  if (stores.length < 4) {
    throw new Error("Not enough stores in the database. At least 4 required.");
  }

  // Assign each store to a specific store owner
  for (let i = 0; i < 4; i++) {
    const store = stores[i];
    const owner = storeOwners[i];
    await prisma.store.update({
      where: { id: store.id },
      data: { userId: owner.id },
    });
    console.log(`Store ${store.id} assigned to Store Owner ${owner.id}`);
  }

  console.log("All four stores have been seeded with their userId!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
