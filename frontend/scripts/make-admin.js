require("dotenv").config({ path: "../../backend/.env" });
const { Client } = require("pg");

// Pass your clerkId as an argument: node scripts/make-admin.js <clerkId>
// Or leave blank to promote ALL users (useful if you're the only user)
const targetClerkId = process.argv[2];

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  await client.connect();

  const res = await client.query('SELECT "id", "fullname", "clerkId", "type" FROM "User"');
  const users = res.rows;

  if (users.length === 0) {
    console.log("⚠️  No users found in database. Please sign up through the app first.");
    return;
  }

  console.log("\n=== Current users ===");
  users.forEach((u, i) => {
    console.log(`[${i + 1}] ${u.fullname} | type: ${u.type} | clerkId: ${u.clerkId || "N/A"}`);
  });

  let toPromote;

  if (targetClerkId) {
    toPromote = users.find((u) => u.clerkId === targetClerkId);
    if (!toPromote) {
      console.log(`\n❌ No user found with clerkId: ${targetClerkId}. Make sure you have logged in at least once.`);
      return;
    }
  } else if (users.length === 1) {
    // Only one user — promote them automatically
    toPromote = users[0];
    console.log(`\nOnly one user found — promoting "${toPromote.fullname}" automatically.`);
  } else {
    console.log("\n⚠️  Multiple users found. Run: node scripts/make-admin.js <clerkId>");
    return;
  }

  await client.query('UPDATE "User" SET "type" = $1 WHERE "clerkId" = $2', ["ADMIN", toPromote.clerkId]);

  console.log(`\n✅ Successfully promoted "${toPromote.fullname}" to ADMIN!`);
  console.log("👉 Remember to also set publicMetadata in your Clerk dashboard to access admin routes.");
  await client.end();
}

main()
  .catch(console.error)
