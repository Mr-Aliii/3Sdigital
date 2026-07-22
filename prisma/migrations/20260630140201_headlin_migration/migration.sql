-- CreateTable
CREATE TABLE "BreakingHeadline" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Breaking',
    "linkUrl" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BreakingHeadline_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BreakingHeadline_isActive_sortOrder_idx" ON "BreakingHeadline"("isActive", "sortOrder");
