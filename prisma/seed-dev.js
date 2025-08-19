import { PrismaClient } from "../generated/prisma/index.js";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  async function createUser(name, email, role, address) {
    const hashed = await bcrypt.hash(email + "@123", 10);
    return prisma.user.create({
      data: { name, email, role, address, password: hashed },
    });
  }

  console.log("Creating users...");
  let users = [];
  let normalUsers = [];
  let storeOwners = [];

  // 2 Admins
  for (let i = 1; i <= 2; i++) {
    users.push(
      await createUser(
        `Admin ${i}`,
        `admin${i}@example.com`,
        "admin",
        `Admin Address ${i}`
      )
    );
  }

  // 10 Normal Users
  for (let i = 1; i <= 10; i++) {
    const u = await createUser(
      `User ${i}`,
      `user${i}@example.com`,
      "normal",
      `User Address ${i}`
    );
    users.push(u);
    normalUsers.push(u); // keep track of normal users only
  }

  // 4 Store Owners
  for (let i = 1; i <= 4; i++) {
    const owner = await createUser(
      `Store Owner ${i}`,
      `owner${i}@example.com`,
      "store_owner",
      `Owner Address ${i}`
    );
    users.push(owner);
    storeOwners.push(owner);
  }

  console.log("Creating stores...");
  let stores = [];
  for (let i = 0; i < storeOwners.length; i++) {
    const store = await prisma.store.create({
      data: {
        name: `Store ${i + 1}`,
        address: `Store Address ${i + 1}`,
      },
    });
    stores.push(store);
  }

  console.log("Creating ratings...");
  for (let i = 0; i < 20; i++) {
    const randomUser =
      normalUsers[Math.floor(Math.random() * normalUsers.length)];
    const randomStore = stores[Math.floor(Math.random() * stores.length)];
    const randomScore = Math.floor(Math.random() * 5) + 1;

    await prisma.rating.create({
      data: {
        score: randomScore,
        userId: randomUser.id,
        storeId: randomStore.id,
      },
    });
  }

  console.log("Done seeding 🎉");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => prisma.$disconnect());
