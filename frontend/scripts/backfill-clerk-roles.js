/**
 * scripts/backfill-clerk-roles.js
 *
 * One-time script: stamps publicMetadata.userType on every existing Clerk user
 * using their role from the NexSched database.
 *
 * Run ONCE from the frontend directory:
 *   node scripts/backfill-clerk-roles.js
 *
 * Prerequisites:
 *   - CLERK_SECRET_KEY set in frontend/.env or frontend/.env.local
 *   - DATABASE_URL set (same Prisma connection string the app uses)
 */

require("dotenv").config({ path: ".env.local" });
require("dotenv").config({ path: ".env" });

const { PrismaClient } = require("@prisma/client");
const { createClerkClient } = require("@clerk/clerk-sdk-node");

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Fetching all users from database...");
  const dbUsers = await prisma.user.findMany({
    select: { clerkId: true, type: true, fullname: true },
  });

  console.log(`Found ${dbUsers.length} users. Starting backfill...\n`);

  let updated = 0;
  let skipped = 0;
  let failed = 0;

  for (const dbUser of dbUsers) {
    try {
      // Fetch the current Clerk user to check existing metadata
      const clerkUser = await clerk.users.getUser(dbUser.clerkId);
      const existingType = clerkUser.publicMetadata?.userType;

      if (existingType) {
        console.log(`  ⏭  ${dbUser.fullname} — already has userType="${existingType}"`);
        skipped++;
        continue;
      }

      // Stamp the role
      await clerk.users.updateUserMetadata(dbUser.clerkId, {
        publicMetadata: { userType: dbUser.type },
      });

      console.log(`  ✅ ${dbUser.fullname} — set userType="${dbUser.type}"`);
      updated++;
    } catch (err) {
      console.error(`  ❌ ${dbUser.fullname} (${dbUser.clerkId}) — FAILED:`, err.message);
      failed++;
    }

    // Rate-limit: Clerk free tier allows ~20 req/s
    await new Promise((r) => setTimeout(r, 60));
  }

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Updated : ${updated}
⏭  Skipped : ${skipped}  (already had metadata)
❌ Failed  : ${failed}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Backfill complete. All users will get the correct dashboard on next login.
  `);
}

main()
  .catch((e) => {
    console.error("Fatal error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
