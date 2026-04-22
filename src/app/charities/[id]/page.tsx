import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CharityDonationForm } from "@/modules/charity/components/CharityDonationForm";

export default async function CharityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("charities").select("*").eq("id", id).single();
  const { data: events } = await supabase
    .from("charity_events")
    .select("*")
    .eq("charity_id", id)
    .order("event_date", { ascending: true });

  if (!data) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-[color:var(--color-ink)] sm:text-4xl">
        {data.name}
      </h1>
      {data.image ? (
        <img
          src={data.image}
          alt={data.name}
          className="mt-6 w-full rounded-[28px] border border-white/10 object-cover shadow-[0_30px_60px_rgba(0,0,0,0.5)]"
        />
      ) : null}
      <p className="mt-4 text-base text-[color:var(--color-ink-muted)]">{data.description}</p>
      {data.is_featured ? (
        <span className="mt-6 inline-flex rounded-full bg-[color:var(--color-accent)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
          Featured
        </span>
      ) : null}
      <div className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[color:var(--color-ink)]">
          Upcoming events
        </h2>
        {events && events.length > 0 ? (
          <div className="space-y-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <p className="text-sm font-semibold">{event.title}</p>
                <p className="text-xs text-[color:var(--color-ink-muted)]">
                  {event.event_date ?? "TBD"}{event.location ? ` · ${event.location}` : ""}
                </p>
                {event.description ? (
                  <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">
                    {event.description}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[color:var(--color-ink-muted)]">No upcoming events yet.</p>
        )}
      </div>
      <div className="mt-10 rounded-[28px] border border-white/10 bg-white/5 p-6">
        <h2 className="font-display text-xl font-semibold text-[color:var(--color-ink)]">
          Make an independent donation
        </h2>
        <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">
          Support this charity directly, outside of your subscription contributions.
        </p>
        <div className="mt-4">
          <CharityDonationForm charityId={data.id} />
        </div>
      </div>
    </div>
  );
}
