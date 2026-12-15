"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { Field, inputCls } from "@/components/admin/AdminUI";

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    setPending(true); setError("");
    try {
      const { error } = mode === "in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name: email.split("@")[0] });
      if (error) setError(error.message || (mode === "in" ? "Invalid email or password." : "Could not create the account."));
      else { router.push("/admin"); router.refresh(); }
    } catch {
      setError("Something went wrong. Try again.");
    } finally { setPending(false); }
  }

  return (
    <form onSubmit={submit} className="mt-8 grid max-w-sm gap-4">
      <Field label="Email"><input name="email" type="email" required autoComplete="username" className={inputCls} /></Field>
      <Field label="Password"><input name="password" type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} className={inputCls} /></Field>
      {error && <p role="alert" className="text-sm text-accent-hi">{error}</p>}
      <button className="btn btn-primary justify-center" disabled={pending}>{pending ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
      <button type="button" className="kicker text-left hover:text-ink" onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(""); }}>
        {mode === "in" ? "First time? Create the admin account" : "Already have an account? Sign in"}
      </button>
    </form>
  );
}
