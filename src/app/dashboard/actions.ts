"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdminAuth } from "@/lib/auth";

export async function saveStaffAction(payload: {
  id?: string;
  employee_code: string;
  full_name: string;
  phone: string;
  working_field: string;
}): Promise<{ error?: string }> {
  const session = await requireAdminAuth();
  const supabase = await createClient();

  const code = payload.employee_code.trim().toUpperCase();
  const name = payload.full_name.trim();
  const phone = payload.phone.trim();
  const field = payload.working_field.trim();

  if (!code || !name || !phone || !field) {
    return {
      error: "Staff Name, Employee ID, Phone Number, and Working Field are all required.",
    };
  }

  // Match department by name if present in departments table
  const { data: matchedDept } = await supabase
    .from("departments")
    .select("id")
    .ilike("name", field)
    .maybeSingle();

  const record = {
    employee_code: code,
    full_name: name,
    phone,
    designation: field,
    department_id: matchedDept?.id || null,
    status: "active",
  };

  if (payload.id) {
    const { error } = await supabase
      .from("employees")
      .update(record)
      .eq("id", payload.id);

    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("employees")
      .insert({ ...record, created_by: session.userId });

    if (error) return { error: error.message };
  }

  revalidatePath("/dashboard");
  return {};
}

export async function deleteStaffAction(id: string): Promise<{ error?: string }> {
  await requireAdminAuth();
  const supabase = await createClient();

  const { error } = await supabase.from("employees").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return {};
}
