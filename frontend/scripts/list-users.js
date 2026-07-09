const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

async function main() {
  const users = await p.user.findMany({
    select: { id: true, fullname: true, clerkId: true, type: true },
  });
  console.log("\n=== Users in database ===");
  users.forEach((u, i) => {
    console.log(`[${i + 1}] name: ${u.fullname} | type: ${u.type} | clerkId: ${u.clerkId}`);
  });
}

main()
  .catch(console.error)
  .finally(() => p.$disconnect());
