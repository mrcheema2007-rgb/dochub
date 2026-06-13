import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type AuditInput = {
  actorId?: string;
  action: string;
  entity: string;
  entityId?: string;
  payload?: Record<string, unknown>;
};

export async function writeAuditLog(entry: AuditInput) {
  const supabase = createSupabaseAdminClient();
  await supabase.from("audit_logs").insert({
    actor_id: entry.actorId ?? null,
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entityId ?? null,
    metadata: entry.payload ?? {},
  });
}
