"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fn =
      mode === "signin"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });
    const { error } = await fn;
    setLoading(false);
    if (error) setError(error.message);
    else router.push("/");
  }

  return (
    <div className="max-w-sm mx-auto mt-16">
      <h1 className="text-2xl font-bold mb-1">Orkhan Live Life</h1>
      <p className="text-sm text-zinc-500 mb-6">
        {mode === "signin" ? "Hesabına daxil ol" : "Yeni hesab yarat"}
      </p>

      <form onSubmit={submit} className="card flex flex-col gap-3">
        <div>
          <label className="label">E-poçt</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Şifrə</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>
        {error && <div className="text-red-400 text-sm">{error}</div>}
        <button type="submit" className="btn-primary justify-center" disabled={loading}>
          {loading ? "..." : mode === "signin" ? "Daxil ol" : "Qeydiyyat"}
        </button>
        <button
          type="button"
          className="text-xs text-zinc-500 hover:text-zinc-300"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        >
          {mode === "signin" ? "Hesabın yoxdur? Qeydiyyatdan keç" : "Hesabın var? Daxil ol"}
        </button>
      </form>
    </div>
  );
}
