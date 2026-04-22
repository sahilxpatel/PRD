import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";

const schema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  payout_status: z.enum(["pending", "paid"]).optional(),
});

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.admin
    .from("winners")
    .select("*, users (email), draws (month)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const withProofs = await Promise.all(
    (data ?? []).map(async (winner) => {
      if (!winner.proof_url) {
        return { ...winner, proof_signed_url: null };
      }

      const { data: signed } = await auth.admin
        .storage
        .from("winner-proofs")
        .createSignedUrl(winner.proof_url, 60 * 60);

      return { ...winner, proof_signed_url: signed?.signedUrl ?? null };
    })
  );

  return NextResponse.json(withProofs);
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = schema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { id, ...updates } = body.data;

  const { data, error } = await auth.admin
    .from("winners")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
