-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "expiresAt" DATETIME NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "activeOrganizationId" TEXT,
    CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "session_activeOrganizationId_fkey" FOREIGN KEY ("activeOrganizationId") REFERENCES "organization" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" DATETIME,
    "refreshTokenExpiresAt" DATETIME,
    "scope" TEXT,
    "password" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "twoFactor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "secret" TEXT NOT NULL,
    "backupCodes" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "failedVerificationCount" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" DATETIME,
    CONSTRAINT "twoFactor_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "organization" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "logo" TEXT,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "member" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'member',
    "createdAt" DATETIME NOT NULL,
    CONSTRAINT "member_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "invitation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "expiresAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "inviterId" TEXT NOT NULL,
    CONSTRAINT "invitation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "invitation_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "organizationRole" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "permission" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    CONSTRAINT "organizationRole_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "device" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fingerprintHash" TEXT NOT NULL,
    "name" TEXT,
    "platform" TEXT,
    "userAgent" TEXT,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" DATETIME,
    CONSTRAINT "device_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "device_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "photoCapture" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "deviceId" TEXT,
    "localCaptureId" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "s3KeyOriginal" TEXT,
    "s3KeyAnnotated" TEXT,
    "clientSha256Original" TEXT,
    "serverSha256Original" TEXT,
    "clientProofHash" TEXT,
    "serverProofHash" TEXT,
    "mimeType" TEXT,
    "fileSize" INTEGER,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "gpsAccuracyM" REAL,
    "capturedAt" DATETIME NOT NULL,
    "createdOfflineAt" DATETIME,
    "serverReceivedAt" DATETIME,
    "syncedAt" DATETIME,
    "syncStatus" TEXT NOT NULL DEFAULT 'draft',
    "metadata" TEXT,
    "sealedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "photoCapture_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "photoCapture_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "photoCapture_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "device" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "photoCaptureEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "photoCaptureId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "actorUserId" TEXT,
    "eventType" TEXT NOT NULL,
    "eventData" TEXT,
    "prevEventHash" TEXT,
    "eventHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "photoCaptureEvent_photoCaptureId_fkey" FOREIGN KEY ("photoCaptureId") REFERENCES "photoCapture" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "photoCaptureEvent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "photoCaptureEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "photoCaptureTag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "color" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "photoCaptureTag_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "photoCaptureTagAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "photoCaptureId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,
    "assignedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "removedAt" DATETIME,
    CONSTRAINT "photoCaptureTagAssignment_photoCaptureId_fkey" FOREIGN KEY ("photoCaptureId") REFERENCES "photoCapture" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "photoCaptureTagAssignment_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "photoCaptureTag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "captureSyncAttempt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "photoCaptureId" TEXT,
    "organizationId" TEXT NOT NULL,
    "actorUserId" TEXT,
    "localCaptureId" TEXT,
    "status" TEXT NOT NULL,
    "errorCode" TEXT,
    "errorMessage" TEXT,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "captureSyncAttempt_photoCaptureId_fkey" FOREIGN KEY ("photoCaptureId") REFERENCES "photoCapture" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "captureSyncAttempt_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "captureSyncAttempt_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "session_activeOrganizationId_idx" ON "session"("activeOrganizationId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE INDEX "account_providerId_idx" ON "account"("providerId");

-- CreateIndex
CREATE INDEX "account_accountId_idx" ON "account"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "account_providerId_accountId_key" ON "account"("providerId", "accountId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE INDEX "twoFactor_userId_idx" ON "twoFactor"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "organization_slug_key" ON "organization"("slug");

-- CreateIndex
CREATE INDEX "member_organizationId_idx" ON "member"("organizationId");

-- CreateIndex
CREATE INDEX "member_userId_idx" ON "member"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "member_organizationId_userId_key" ON "member"("organizationId", "userId");

-- CreateIndex
CREATE INDEX "invitation_organizationId_idx" ON "invitation"("organizationId");

-- CreateIndex
CREATE INDEX "invitation_email_idx" ON "invitation"("email");

-- CreateIndex
CREATE INDEX "invitation_inviterId_idx" ON "invitation"("inviterId");

-- CreateIndex
CREATE INDEX "organizationRole_organizationId_idx" ON "organizationRole"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "organizationRole_organizationId_role_key" ON "organizationRole"("organizationId", "role");

-- CreateIndex
CREATE INDEX "device_organizationId_idx" ON "device"("organizationId");

-- CreateIndex
CREATE INDEX "device_userId_idx" ON "device"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "device_organizationId_userId_fingerprintHash_key" ON "device"("organizationId", "userId", "fingerprintHash");

-- CreateIndex
CREATE UNIQUE INDEX "photoCapture_publicId_key" ON "photoCapture"("publicId");

-- CreateIndex
CREATE INDEX "photoCapture_organizationId_capturedAt_idx" ON "photoCapture"("organizationId", "capturedAt");

-- CreateIndex
CREATE INDEX "photoCapture_organizationId_userId_capturedAt_idx" ON "photoCapture"("organizationId", "userId", "capturedAt");

-- CreateIndex
CREATE INDEX "photoCapture_organizationId_latitude_longitude_idx" ON "photoCapture"("organizationId", "latitude", "longitude");

-- CreateIndex
CREATE INDEX "photoCapture_syncStatus_idx" ON "photoCapture"("syncStatus");

-- CreateIndex
CREATE INDEX "photoCapture_deviceId_idx" ON "photoCapture"("deviceId");

-- CreateIndex
CREATE UNIQUE INDEX "photoCapture_organizationId_userId_localCaptureId_key" ON "photoCapture"("organizationId", "userId", "localCaptureId");

-- CreateIndex
CREATE INDEX "photoCaptureEvent_photoCaptureId_createdAt_idx" ON "photoCaptureEvent"("photoCaptureId", "createdAt");

-- CreateIndex
CREATE INDEX "photoCaptureEvent_organizationId_createdAt_idx" ON "photoCaptureEvent"("organizationId", "createdAt");

-- CreateIndex
CREATE INDEX "photoCaptureEvent_actorUserId_idx" ON "photoCaptureEvent"("actorUserId");

-- CreateIndex
CREATE UNIQUE INDEX "photoCaptureEvent_photoCaptureId_eventHash_key" ON "photoCaptureEvent"("photoCaptureId", "eventHash");

-- CreateIndex
CREATE INDEX "photoCaptureTag_organizationId_idx" ON "photoCaptureTag"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "photoCaptureTag_organizationId_slug_key" ON "photoCaptureTag"("organizationId", "slug");

-- CreateIndex
CREATE INDEX "photoCaptureTagAssignment_photoCaptureId_idx" ON "photoCaptureTagAssignment"("photoCaptureId");

-- CreateIndex
CREATE INDEX "photoCaptureTagAssignment_tagId_idx" ON "photoCaptureTagAssignment"("tagId");

-- CreateIndex
CREATE UNIQUE INDEX "photoCaptureTagAssignment_photoCaptureId_tagId_key" ON "photoCaptureTagAssignment"("photoCaptureId", "tagId");

-- CreateIndex
CREATE INDEX "captureSyncAttempt_photoCaptureId_idx" ON "captureSyncAttempt"("photoCaptureId");

-- CreateIndex
CREATE INDEX "captureSyncAttempt_organizationId_createdAt_idx" ON "captureSyncAttempt"("organizationId", "createdAt");

-- CreateIndex
CREATE INDEX "captureSyncAttempt_actorUserId_idx" ON "captureSyncAttempt"("actorUserId");

-- CreateIndex
CREATE INDEX "captureSyncAttempt_localCaptureId_idx" ON "captureSyncAttempt"("localCaptureId");
