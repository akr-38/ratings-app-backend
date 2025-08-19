import { PrismaClient } from "../generated/prisma/index.js";

const prisma = new PrismaClient();

async function main() {
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();
  console.log("Database cleaned ✅");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => prisma.$disconnect());
