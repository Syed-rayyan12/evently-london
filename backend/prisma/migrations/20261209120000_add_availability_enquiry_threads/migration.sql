ALTER TABLE "CustomerEnquiry"
ADD COLUMN "requestedDate" TEXT,
ADD COLUMN "availabilityDecision" TEXT;

CREATE TABLE "CustomerEnquiryReply" (
    "id" TEXT NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "author" "UserRole" NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomerEnquiryReply_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CustomerEnquiryReply_enquiryId_createdAt_idx"
ON "CustomerEnquiryReply"("enquiryId", "createdAt");

ALTER TABLE "CustomerEnquiryReply"
ADD CONSTRAINT "CustomerEnquiryReply_enquiryId_fkey"
FOREIGN KEY ("enquiryId") REFERENCES "CustomerEnquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
