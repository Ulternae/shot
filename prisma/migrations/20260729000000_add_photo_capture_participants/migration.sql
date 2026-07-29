-- CreateTable
CREATE TABLE "photoCaptureParticipant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "photoCaptureId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "addedByUserId" TEXT,
    "addedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "photoCaptureParticipant_photoCaptureId_fkey" FOREIGN KEY ("photoCaptureId") REFERENCES "photoCapture" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "photoCaptureParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "photoCaptureParticipant_addedByUserId_fkey" FOREIGN KEY ("addedByUserId") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Backfill every capture author as its first participant.
INSERT INTO "photoCaptureParticipant" (
    "id",
    "photoCaptureId",
    "userId",
    "addedByUserId",
    "addedAt"
)
SELECT
    'legacy_' || "id",
    "id",
    "userId",
    "userId",
    "capturedAt"
FROM "photoCapture";

-- CreateIndex
CREATE UNIQUE INDEX "photoCaptureParticipant_photoCaptureId_userId_key"
ON "photoCaptureParticipant"("photoCaptureId", "userId");

-- CreateIndex
CREATE INDEX "photoCaptureParticipant_userId_idx"
ON "photoCaptureParticipant"("userId");
