import { ButtonLink } from "@/components/ui/button";

export function CtaBanner() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-20">
      <div className="rounded-[32px] bg-white/[0.06] border border-white/10 backdrop-blur-xl px-6 py-12 text-white sm:px-10">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">
          Ready to play for something bigger?
        </h2>
        <p className="mt-3 max-w-xl text-white/70">
          Join the membership, track your next rounds, and take part in a draw that fuels real change.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/signup" size="lg">
            Become a member
          </ButtonLink>
          <ButtonLink href="/charities" variant="secondary" size="lg">
            Explore charities
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
