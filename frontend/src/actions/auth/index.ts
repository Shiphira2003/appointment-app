"use server";

import { client } from "@/lib/prisma";
import { clerkClient, currentUser, redirectToSignIn } from "@clerk/nextjs";
import { headers } from "next/headers";
import { onGetAllAccountDomains } from "../settings";

/**
 * Called after Clerk OTP verification succeeds.
 * Saves the user to the DB and stamps publicMetadata.userType on the Clerk
 * user so the dashboard can read the role directly from the session JWT —
 * no manual Clerk dashboard editing required.
 */
export const onCompleteUserRegistration = async (
  fullname: string,
  clerkId: string,
  type: string
) => {
  try {
    const registered = await client.user.create({
      data: {
        fullname,
        clerkId,
        type,
      },
      select: {
        fullname: true,
        id: true,
        type: true,
      },
    });

    if (registered) {
      // Stamp the role onto Clerk publicMetadata so the dashboard JWT contains it
      await clerkClient.users.updateUserMetadata(clerkId, {
        publicMetadata: { userType: type },
      });
      return { status: 200, user: registered };
    }
  } catch (error) {
    console.log(error);
    return { status: 400 };
  }
};

export const onLoginUser = async () => {
  await headers();
  const user = await currentUser();
  if (!user) redirectToSignIn();
  else {
    try {
      // Upsert: create DB record if user logged in via Clerk but skipped the sign-up form
      const authenticated = await client.user.upsert({
        where: { clerkId: user.id },
        update: {},
        create: {
          clerkId: user.id,
          fullname:
            [user.firstName, user.lastName].filter(Boolean).join(" ") ||
            user.emailAddresses[0]?.emailAddress ||
            "User",
          type: "owner",
        },
        select: {
          fullname: true,
          id: true,
          type: true,
        },
      });

      if (authenticated) {
        // ── Backfill Clerk publicMetadata for existing users ──────────────────
        // If userType is not yet stamped on the Clerk user (e.g. pre-refactor
        // accounts), set it now using the DB type so the dashboard role check
        // works without any manual Clerk dashboard edits.
        const existingMeta = (user.publicMetadata ?? {}) as { userType?: string };
        if (!existingMeta.userType) {
          try {
            await clerkClient.users.updateUserMetadata(user.id, {
              publicMetadata: { userType: authenticated.type },
            });
          } catch (metaErr) {
            // Non-fatal — dashboard falls back to DB type field
            console.warn("Could not backfill Clerk metadata:", metaErr);
          }
        }

        const domains = await onGetAllAccountDomains();
        return { status: 200, user: authenticated, domain: domains?.domains };
      }
    } catch (error) {
      console.log(error);
      return { status: 400 };
    }
  }
};

