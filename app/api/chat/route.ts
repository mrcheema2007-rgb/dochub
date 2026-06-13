import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { badRequest, created, ok, serverError } from "@/lib/api";
import { z } from "zod";

const chatSchema = z.object({
  senderId: z.string().uuid(),
  receiverId: z.string().uuid(),
  appointmentId: z.string().uuid().optional(),
  message: z.string().min(1).optional(),
  fileUrl: z.string().url().optional(),
});

export async function GET() {
  try {
    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("chats").select("*").order("created_at", { ascending: true });
    if (error) return serverError(error.message);
    return ok({ messages: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Chat lookup failed");
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid chat payload", parsed.error.flatten());

    const db = createSupabaseAdminClient();
    const { data, error } = await db
      .from("chats")
      .insert({
        sender_id: parsed.data.senderId,
        receiver_id: parsed.data.receiverId,
        appointment_id: parsed.data.appointmentId ?? null,
        message: parsed.data.message ?? null,
        file_url: parsed.data.fileUrl ?? null,
      })
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created({ message: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Chat send failed");
  }
}
