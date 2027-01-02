-- CreateEnum
CREATE TYPE "CollaborationEventKind" AS ENUM ('ADDED', 'ENDED', 'RESUMED', 'REMOVED');

-- AlterTable
ALTER TABLE "collaborations" ADD COLUMN     "removedAt" TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "cancelReason" TEXT;

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "voidReason" TEXT;

-- CreateTable
CREATE TABLE "collaboration_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "collaborationId" UUID NOT NULL,
    "kind" "CollaborationEventKind" NOT NULL,
    "capacity" TEXT NOT NULL,
    "endedAt" TIMESTAMPTZ(3),
    "actorId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "collaboration_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "budget_changes" (
    "projectId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "previousCurrency" "Currency",
    "previousAmount" DECIMAL(14,2),
    "currency" "Currency",
    "amount" DECIMAL(14,2),
    "changedById" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "budget_changes_pkey" PRIMARY KEY ("projectId","version")
);

-- CreateIndex
CREATE INDEX "collaboration_events_collaborationId_createdAt_idx" ON "collaboration_events"("collaborationId", "createdAt");

-- AddForeignKey
ALTER TABLE "collaboration_events" ADD CONSTRAINT "collaboration_events_collaborationId_fkey" FOREIGN KEY ("collaborationId") REFERENCES "collaborations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collaboration_events" ADD CONSTRAINT "collaboration_events_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_changes" ADD CONSTRAINT "budget_changes_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_changes" ADD CONSTRAINT "budget_changes_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Written by hand: rules Prisma can't describe in schema.prisma.
ALTER TABLE "collaboration_events" ADD CONSTRAINT "collaboration_events_end_date" CHECK (("kind" <> 'ADDED' OR "endedAt" IS NULL) AND ("kind" NOT IN ('ENDED', 'RESUMED') OR "endedAt" IS NOT NULL));
ALTER TABLE "budget_changes" ADD CONSTRAINT "budget_changes_valid" CHECK ("version" > 0 AND num_nonnulls("previousAmount", "amount") > 0 AND ("previousCurrency" IS NULL) = ("previousAmount" IS NULL) AND ("currency" IS NULL) = ("amount" IS NULL) AND ("previousAmount" IS NULL OR "previousAmount" > 0) AND ("amount" IS NULL OR "amount" > 0));
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_cancel_reason" CHECK (("status" = 'CANCELLED') = ("cancelReason" IS NOT NULL) AND ("cancelReason" IS NULL OR length(btrim("cancelReason")) > 0));
ALTER TABLE "payments" ADD CONSTRAINT "payments_void_reason" CHECK (("voidedAt" IS NULL) = ("voidReason" IS NULL) AND ("voidReason" IS NULL OR length(btrim("voidReason")) > 0));
