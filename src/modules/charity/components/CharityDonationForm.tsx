"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createDonation } from "@/services/donations";
import { formatCurrency } from "@/lib/utils";

export function CharityDonationForm({ charityId }: { charityId: string }) {
  const [amount, setAmount] = useState(25);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!amount || amount < 1) {
      setError("Enter a donation of at least $1.");
      return;
    }

    setLoading(true);
    try {
      const amountCents = Math.round(amount * 100);
      await createDonation({ charityId, amountCents, message: message.trim() || null });
      setSuccess(`Thanks! You pledged ${formatCurrency(amountCents)}.`);
      setMessage("");
    } catch (donationError) {
      setError((donationError as Error).message || "Unable to record donation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Donation amount (USD)</Label>
          <Input
            type="number"
            min={1}
            step="1"
            value={amount}
            onChange={(event) => setAmount(Number(event.target.value))}
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <Label>Message (optional)</Label>
          <Input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Share why this cause matters"
            disabled={loading}
          />
        </div>
      </div>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-400">{success}</p> : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Saving" : "Pledge donation"}
      </Button>
    </form>
  );
}
