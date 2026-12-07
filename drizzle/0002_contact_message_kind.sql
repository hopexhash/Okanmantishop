ALTER TABLE "contact_messages" ADD COLUMN "kind" varchar(20) DEFAULT 'contact' NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "details" jsonb;