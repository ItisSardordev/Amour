-- Upgrade the single-owner deployment to multi-user accounts while preserving data.
ALTER TABLE "AdminUser" RENAME TO "User";
ALTER TABLE "User" RENAME CONSTRAINT "AdminUser_pkey" TO "User_pkey";
ALTER INDEX "AdminUser_email_key" RENAME TO "User_email_key";
ALTER TABLE "AdminSession" RENAME TO "UserSession";
ALTER TABLE "UserSession" RENAME CONSTRAINT "AdminSession_pkey" TO "UserSession_pkey";
ALTER TABLE "UserSession" RENAME CONSTRAINT "AdminSession_userId_fkey" TO "UserSession_userId_fkey";
ALTER INDEX "AdminSession_tokenHash_key" RENAME TO "UserSession_tokenHash_key";
ALTER INDEX "AdminSession_userId_idx" RENAME TO "UserSession_userId_idx";
ALTER INDEX "AdminSession_expiresAt_idx" RENAME TO "UserSession_expiresAt_idx";

-- The earliest existing owner becomes platform Super Admin. Other legacy admin accounts
-- become normal creators so they retain access without sharing the same workspace.
UPDATE "User" SET "role" = 'user' WHERE "role" = 'admin';
WITH first_owner AS (
  SELECT "id" FROM "User" ORDER BY "createdAt" ASC, "id" ASC LIMIT 1
)
UPDATE "User" SET "role" = 'superadmin' WHERE "id" IN (SELECT "id" FROM first_owner);

-- Fresh installs have no legacy AdminUser row. Create a disabled bootstrap identity so
-- Invitation.ownerId and TelegramSettings.userId can be made NOT NULL safely.
-- scripts/create-admin.js replaces this identity with the configured Super Admin.
INSERT INTO "User" ("id", "email", "name", "passwordHash", "role", "active", "createdAt", "updatedAt")
SELECT
  'bootstrap-platform-owner',
  '__bootstrap__@a-deux.invalid',
  'Platform Owner',
  '!BOOTSTRAP_PASSWORD_NOT_CONFIGURED!',
  'superadmin',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "User" WHERE "role" = 'superadmin');
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'user';
ALTER TABLE "User" ALTER COLUMN "name" SET DEFAULT 'Creator';
CREATE INDEX "User_role_createdAt_idx" ON "User"("role", "createdAt");
CREATE INDEX "User_active_createdAt_idx" ON "User"("active", "createdAt");

-- Existing invitations and the former shared Telegram integration are assigned to the
-- original primary owner. New registrations will own only their own records.
ALTER TABLE "Invitation" ADD COLUMN "ownerId" TEXT;
UPDATE "Invitation"
SET "ownerId" = (SELECT "id" FROM "User" WHERE "role" = 'superadmin' ORDER BY "createdAt" ASC LIMIT 1);
ALTER TABLE "Invitation" ALTER COLUMN "ownerId" SET NOT NULL;
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX "Invitation_ownerId_createdAt_idx" ON "Invitation"("ownerId", "createdAt");

ALTER TABLE "TelegramSettings" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "TelegramSettings" ADD COLUMN "userId" TEXT;
UPDATE "TelegramSettings"
SET "userId" = (SELECT "id" FROM "User" WHERE "role" = 'superadmin' ORDER BY "createdAt" ASC LIMIT 1);
DELETE FROM "TelegramSettings" WHERE "userId" IS NULL;
ALTER TABLE "TelegramSettings" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "TelegramSettings" ADD CONSTRAINT "TelegramSettings_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE UNIQUE INDEX "TelegramSettings_userId_key" ON "TelegramSettings"("userId");
