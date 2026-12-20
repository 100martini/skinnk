-- AlterTable
ALTER TABLE "links" ADD COLUMN "owner_hash" TEXT;

-- CreateIndex
CREATE INDEX "links_owner_hash_idx" ON "links"("owner_hash");
