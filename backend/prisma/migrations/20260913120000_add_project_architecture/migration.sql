ALTER TABLE "Project"
ADD COLUMN "architectureEnabled" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "ProjectArchitectureLayer" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "shortLabel" TEXT,
    "description" TEXT,
    "technologies" TEXT,
    "fileReference" TEXT,
    "input" TEXT,
    "output" TEXT,
    "codeExample" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectArchitectureLayer_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ProjectArchitectureLayer_projectId_order_idx" ON "ProjectArchitectureLayer"("projectId", "order");

ALTER TABLE "ProjectArchitectureLayer"
ADD CONSTRAINT "ProjectArchitectureLayer_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
