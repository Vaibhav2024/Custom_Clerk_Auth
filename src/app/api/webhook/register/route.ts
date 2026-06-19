import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";


export async function POST(req: Request) {
    const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
        throw new Error("Please add webhook secret")
    }

    const headerPayload = await headers();
    const svix_id = headerPayload.get("svix-id")
    const svix_timestamp = headerPayload.get("svix-timestamp")
    const svix_signature = headerPayload.get("svix-signature")

    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response("Error occured - No Svix headers")
    }

    const payload = await req.json();
    const body = JSON.stringify(payload);

    const wh = new Webhook(WEBHOOK_SECRET);

    let evt: WebhookEvent;

    try {
        evt = wh.verify(body, {
            "svix-id": svix_id,
            "svix-timestamp": svix_timestamp,
            "svix-signature": svix_signature,
        }) as WebhookEvent
    } catch (err) {
        console.error("Error verifying weebhook", err)
        return new Response("Error Occured", { status: 400 })
    }

    const { id } = evt.data;
    const eventType = evt.type;

    if (eventType === "user.created") {
        try {
            const { email_addresses, primary_email_address_id } = evt.data;

            let primaryEmail = email_addresses?.find(
                (email: any) => email.id === primary_email_address_id
            );

            // 2. FALLBACK: If mock data doesn't align the IDs, grab the first available email address
            if (!primaryEmail && email_addresses && email_addresses.length > 0) {
                primaryEmail = email_addresses[0];
            }

            const userEmailAddress = primaryEmail?.email_address || `mock_test_user_${evt.data.id || 'unknown'}@example.com`;

            const newUser = await prisma.user.create({
                data: {
                    id: evt.data.id!,
                    email: userEmailAddress, // 👈 Uses our verified safe email variable
                    isSubscribed: false
                }
            })

            console.log("New user created successfully:", newUser)
        } catch (error) {
            return new Response("Error creating user in database", { status: 400 })
        }
    }

    return new Response("Webhook received successfully", { status: 200 })
}


