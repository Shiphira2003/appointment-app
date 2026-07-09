const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

// Pass your clerkId as an argument: node scripts/make-admin.js <clerkId>
// Or leave blank to promote ALL users (useful if you're the only user)
const targetClerkId = process.argv[2];

async function main() {
  const users = await p.user.findMany({
    select: { id: true, fullname: true, clerkId: true, type: true },
  });

  if (users.length === 0) {
    console.log("⚠️  No users found in database. Please sign up through the app first at http://localhost:3002/sign-up");
    return;
  }

  console.log("\n=== Current users ===");
  users.forEach((u, i) => {
    console.log(`[${i + 1}] ${u.fullname} | type: ${u.type} | clerkId: ${u.clerkId}`);
  });

  let toPromote;

  if (targetClerkId) {
    toPromote = users.find((u) => u.clerkId === targetClerkId);
    if (!toPromote) {
      console.log(`\n❌ No user found with clerkId: ${targetClerkId}`);
      return;
    }
  } else if (users.length === 1) {
    // Only one user — promote them automatically
    toPromote = users[0];
    console.log(`\nOnly one user found — promoting ${toPromote.fullname} automatically.`);
  } else {
    console.log("\n⚠️  Multiple users found. Run: node scripts/make-admin.js <clerkId>");
    return;
  }

  await p.user.update({
    where: { clerkId: toPromote.clerkId },
    data: { type: "ADMIN" },
  });

  console.log(`\n✅ Successfully promoted "${toPromote.fullname}" to ADMIN!`);
  console.log("👉 Now go to http://localhost:3002/admin");
}

main()
  .catch(console.error)
  .finally(() => p.$disconnect());
