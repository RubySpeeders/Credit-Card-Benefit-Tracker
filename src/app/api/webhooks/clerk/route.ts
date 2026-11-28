import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { WebhookEvent } from "@clerk/nextjs/server";

export async function POST(req: NextRequest) {
  let evt: WebhookEvent;
  
  try {
    evt = await verifyWebhook(req);
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error verifying webhook", { status: 400 });
  }

  const eventType = evt.type;

  // When a user signs up, save them to Vercel Postgres
  if (eventType === 'user.created') {
    const { id, email_addresses } = evt.data;
    const primaryEmail = email_addresses[0].email_address;

    await prisma.user.create({
      data: {
        id: id,
        email: primaryEmail,
      },
    });
    console.log(`User ${id} synced to database`);
  }

  return new Response('Webhook received', { status: 200 });
}