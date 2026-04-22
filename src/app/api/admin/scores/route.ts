import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";

const updateSchema = z.object({
  id: z.string().min(1),
  score: z.number().int().min(1).max(45),
  date: z.string().min(1),
});

const deleteSchema = z.object({
  id: z.string().min(1),
});

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim();

  let builder = auth.admin
    .from("scores")
    .select("*, users (email)")
    .order("date", { ascending: false })
    .limit(200);

  if (query) {
    const { data: users } = await auth.admin
      .from("users")
      .select("id")
      .ilike("email", `%${query}%`)
      .limit(50);

    const userIds = (users ?? []).map((user) => user.id);
    if (userIds.length === 0) {
      return NextResponse.json([]);
    }

    builder = builder.in("user_id", userIds);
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
    .from("scores")
    .update({ score: body.data.score, date: body.data.date })
    .eq("id", body.data.id)
    .select("*, users (email)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = deleteSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { error } = await auth.admin.from("scores").delete().eq("id", body.data.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
