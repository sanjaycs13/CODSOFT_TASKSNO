"use server";

import { audit, runAction, runDelete, type FormState } from "@/lib/action-helpers";
import { getResource } from "@/lib/admin-resources";

export async function saveResourceAction(key: string, id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const resource = getResource(key);
  if (!resource) return { message: "Unknown section." };
  return runAction({
    roles: ["ADMIN"],
    schema: resource.schema,
    formData,
    uniqueMessage: "A record with the same name or code already exists.",
    revalidate: [`/admin/${key}`, "/admin/dashboard"],
    redirectTo: `/admin/${key}`,
    handler: async (data, user) => {
      if (id) await resource.update(id, data, user.id);
      else await resource.create(data, user.id);
      await audit(user.id, id ? "UPDATE" : "CREATE", resource.singular, id);
    },
  });
}

export async function deleteResourceAction(key: string, id: string) {
  const resource = getResource(key);
  if (!resource) return { ok: false, message: "Unknown section." };
  return runDelete(["ADMIN"], async (user) => {
    await resource.remove(id);
    await audit(user.id, "DELETE", resource.singular, id);
  }, [`/admin/${key}`, "/admin/dashboard"]);
}
