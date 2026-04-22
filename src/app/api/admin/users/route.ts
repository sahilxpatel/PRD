import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";

const updateSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["user", "admin"]),
});

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim();

  let builder = auth.admin
    .from("users")
    .select("id, email, role, created_at, subscriptions (status, plan_type, renewal_date)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (query) {
    builder = builder.ilike("email", `%${query}%`);
  }

  const { data, error } = await builder;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = updateSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { data, error } = await auth.admin
    .from("users")
    .update({ role: body.data.role })
    .eq("id", body.data.id)
    .select("id, email, role")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
