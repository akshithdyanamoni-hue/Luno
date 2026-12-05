ALTER TABLE "RefreshToken" ADD COLUMN "familyId" UUID;

UPDATE "RefreshToken"
SET "familyId" = gen_random_uuid()
WHERE "familyId" IS NULL;

ALTER TABLE "RefreshToken" ALTER COLUMN "familyId" SET NOT NULL;

CREATE INDEX "RefreshToken_familyId_revokedAt_idx"
ON "RefreshToken"("familyId", "revokedAt");
