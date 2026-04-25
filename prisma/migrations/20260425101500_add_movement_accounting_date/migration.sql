ALTER TABLE "Movement" ADD COLUMN "accountingDate" TIMESTAMP(3);

UPDATE "Movement"
SET "accountingDate" = "date"
WHERE "accountingDate" IS NULL;

ALTER TABLE "Movement"
ALTER COLUMN "accountingDate" SET NOT NULL;

CREATE INDEX "Movement_accountingDate_idx" ON "Movement"("accountingDate");
CREATE INDEX "Movement_subcategoryId_accountingDate_idx" ON "Movement"("subcategoryId", "accountingDate");
