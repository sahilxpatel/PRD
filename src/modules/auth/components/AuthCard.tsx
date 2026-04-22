"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { listCharities } from "@/services/charities";
import { signInWithPassword, signUpWithPassword } from "@/services/auth";
import type { Charity } from "@/types/database";

export function AuthCard({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [charities, setCharities] = useState<Charity[]>([]);
  const [charityId, setCharityId] = useState<string>("");
  const [percentage, setPercentage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "signup") {
      listCharities()
        .then((list) => {
          setCharities(list);
          setCharityId(list[0]?.id ?? "");
        })
        .catch(() => null);
    }
  }, [mode]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === "login") {
        await signInWithPassword(email, password);
        setSuccess("Welcome back.");
        router.refresh();
        router.push("/dashboard");
      } else {
        await signUpWithPassword({
          email,
          password,
          charityId,
          contributionPercentage: percentage,
        });
        setSuccess("Check your email to confirm your account.");
      }
    } catch (submitError) {
      setError((submitError as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardTitle>{mode === "login" ? "Welcome back" : "Create your membership"}</CardTitle>
      <CardDescription className="mt-2">
        {mode === "login"
          ? "Log in to access your dashboard."
          : "Join the draw and choose where your impact goes."}
      </CardDescription>
      <CardContent>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Password</Label>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {mode === "signup" ? (
            <>
              <div className="space-y-2">
                <Label>Charity selection</Label>
                <select
                  className="h-11 w-full rounded-2xl border border-black/10 bg-white/80 px-4 text-sm"
                  value={charityId}
                  onChange={(event) => setCharityId(event.target.value)}
                >
                  {charities.map((charity) => (
                    <option key={charity.id} value={charity.id}>
                      {charity.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Contribution percentage</Label>
                <Input
                  type="number"
                  min={10}
                  max={100}
                  value={percentage}
                  onChange={(event) => setPercentage(Number(event.target.value))}
                />
              </div>
            </>
          ) : null}
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          {success ? <p className="text-sm text-emerald-600">{success}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Working" : mode === "login" ? "Log in" : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-[color:var(--color-ink-muted)]">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <Link href={mode === "login" ? "/signup" : "/login"} className="font-semibold">
            {mode === "login" ? "Sign up" : "Log in"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
