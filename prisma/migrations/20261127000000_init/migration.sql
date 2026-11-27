CREATE TABLE "AdminUser" (
  "id" TEXT NOT NULL, "email" TEXT NOT NULL, "name" TEXT NOT NULL DEFAULT 'Owner',
  "passwordHash" TEXT NOT NULL, "role" TEXT NOT NULL DEFAULT 'admin', "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

CREATE TABLE "AdminSession" (
  "id" TEXT NOT NULL, "tokenHash" TEXT NOT NULL, "userId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AdminSession_tokenHash_key" ON "AdminSession"("tokenHash");
CREATE INDEX "AdminSession_userId_idx" ON "AdminSession"("userId");
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Invitation" (
  "id" TEXT NOT NULL, "slug" TEXT NOT NULL, "title" TEXT NOT NULL, "subtitle" TEXT NOT NULL DEFAULT '',
  "introText" TEXT NOT NULL DEFAULT '', "reviewTitle" TEXT NOT NULL DEFAULT '', "reviewText" TEXT NOT NULL DEFAULT '',
  "thanksTitle" TEXT NOT NULL DEFAULT '', "thanksText" TEXT NOT NULL DEFAULT '', "senderName" TEXT NOT NULL DEFAULT '',
  "senderSignature" TEXT NOT NULL DEFAULT '', "coverImageUrl" TEXT NOT NULL DEFAULT '', "theme" JSONB NOT NULL,
  "buttonLabels" JSONB NOT NULL, "steps" JSONB NOT NULL, "places" JSONB NOT NULL,
  "availableDates" JSONB NOT NULL, "timeSlots" JSONB NOT NULL, "questions" JSONB NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT false, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Invitation_slug_key" ON "Invitation"("slug");
CREATE INDEX "Invitation_published_createdAt_idx" ON "Invitation"("published", "createdAt");

CREATE TABLE "InvitationResponse" (
  "id" TEXT NOT NULL, "invitationId" TEXT NOT NULL, "invitationSlug" TEXT NOT NULL,
  "invitationTitle" TEXT NOT NULL, "guestName" TEXT NOT NULL DEFAULT '', "consent" BOOLEAN NOT NULL DEFAULT false,
  "chosenDate" TEXT NOT NULL DEFAULT '', "chosenDateLabel" TEXT NOT NULL DEFAULT '', "chosenTime" TEXT NOT NULL DEFAULT '',
  "chosenPlace" TEXT NOT NULL DEFAULT '', "customPlace" TEXT NOT NULL DEFAULT '', "answers" JSONB NOT NULL DEFAULT '[]',
  "telegramStatus" TEXT NOT NULL DEFAULT 'pending', "telegramError" TEXT NOT NULL DEFAULT '',
  "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InvitationResponse_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "InvitationResponse_invitationId_submittedAt_idx" ON "InvitationResponse"("invitationId", "submittedAt");
CREATE INDEX "InvitationResponse_submittedAt_idx" ON "InvitationResponse"("submittedAt");
ALTER TABLE "InvitationResponse" ADD CONSTRAINT "InvitationResponse_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "Invitation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "TelegramSettings" (
  "id" TEXT NOT NULL DEFAULT 'default', "botToken" TEXT NOT NULL DEFAULT '', "chatId" TEXT NOT NULL DEFAULT '',
  "botUsername" TEXT NOT NULL DEFAULT '', "connected" BOOLEAN NOT NULL DEFAULT false, "lastCheckedAt" TIMESTAMP(3),
  "lastStatus" TEXT NOT NULL DEFAULT 'never', "lastError" TEXT NOT NULL DEFAULT '',
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "TelegramSettings_pkey" PRIMARY KEY ("id")
);
