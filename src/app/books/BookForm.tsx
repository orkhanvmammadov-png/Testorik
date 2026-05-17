"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function BookForm() {
  const router = useRouter();
  const supabase = createClient();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState("");
  const [status, setStatus] = useState<"want" | "reading" | "finished" | "paused">("reading");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Auth lazımdır");
      setSaving(false);
      return;
    }
    const { error } = await supabase.from("books").insert({
      user_id: user.id,
      title,
      author: author || null,
      total_pages: pages ? Number(pages) : null,
      status,
    });
    setSaving(false);
    if (error) setError(error.message);
    else {
      setTitle("");
      setAuthor("");
      setPages("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={save} className="card grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
      <div className="md:col-span-2">
        <label className="label">Başlıq</label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div>
        <label className="label">Müəllif</label>
        <input className="input" value={author} onChange={(e) => setAuthor(e.target.value)} />
      </div>
      <div>
        <label className="label">Səhifə</label>
        <input
          className="input"
          type="number"
          value={pages}
          onChange={(e) => setPages(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Status</label>
        <select
          className="input"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="reading">Oxunur</option>
          <option value="want">İstək</option>
          <option value="finished">Bitmiş</option>
          <option value="paused">Dayandırılıb</option>
        </select>
      </div>
      <button type="submit" className="btn-primary justify-center md:col-span-5" disabled={saving}>
        {saving ? "..." : "Əlavə et"}
      </button>
      {error && <div className="md:col-span-5 text-red-400 text-sm">{error}</div>}
    </form>
  );
}
