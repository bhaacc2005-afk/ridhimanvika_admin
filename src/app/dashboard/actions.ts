"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdminAuth } from "@/lib/auth";

export async function saveStaffAction(payload: {
  id?: string;
  first_name: string;
  last_name: string;
  aadhaar_number: string;
  pan_number: string;
  date_of_birth: string;
  phone: string;
  present_address: string;
  service_name: string;
}): Promise<{ error?: string }> {
  const session = await requireAdminAuth();
  const supabase = await createClient();

  const firstName = payload.first_name.trim();
  const lastName = payload.last_name.trim();
  const aadhaar = payload.aadhaar_number.replace(/\s+/g, "").trim();
  const pan = payload.pan_number.trim().toUpperCase();
  const dob = payload.date_of_birth.trim();
  const phone = payload.phone.trim();
  const presentAddress = payload.present_address.trim();
  const serviceName = payload.service_name.trim();

  if (
    !firstName ||
    !lastName ||
    !aadhaar ||
    !pan ||
    !dob ||
    !phone ||
    !presentAddress ||
    !serviceName
  ) {
    return { error: "All 8 employee fields are required." };
  }

  if (!/^\d{12}$/.test(aadhaar)) {
    return { error: "Aadhaar number must be exactly 12 digits." };
  }

  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
    return { error: "PAN number must be in valid format (e.g. ABCDE1234F)." };
  }

  const { data: matchedDept } = await supabase
    .from("departments")
    .select("id")
    .ilike("name", serviceName)
    .maybeSingle();

  const fullName = `${firstName} ${lastName}`.trim();

  const baseRecord = {
    first_name: firstName,
    last_name: lastName,
    full_name: fullName,
    aadhaar_number: aadhaar,
    pan_number: pan,
    date_of_birth: dob,
    phone,
    present_address: presentAddress,
    designation: serviceName,
    department_id: matchedDept?.id || null,
    status: "active",
  };

  if (payload.id) {
    const { error } = await supabase
      .from("employees")
      .update(baseRecord)
      .eq("id", payload.id);

    if (error) return { error: error.message };
  } else {
    const generatedCode = `RME-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const { error } = await supabase.from("employees").insert({
      ...baseRecord,
      employee_code: generatedCode,
      created_by: session.userId,
    });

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
