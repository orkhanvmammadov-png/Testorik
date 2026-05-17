"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Book } from "@/lib/types";

export default function BookCard({ book }: { book: Book }) {
  const router = useRouter();
  const supabase = createClient();
  const [page, setPage] = useState(book.current_page);
  const [saving, setSaving] = useState(false);

  const progress = book.total_pages ? Math.min(100, (page / book.total_pages) * 100) : 0;

  async function updatePage(newPage: number) {
    setSaving(true);
    setPage(newPage);
    const patch: Partial<Book> = { current_page: newPage };
    if (book.total_pages && newPage >= book.total_pages) {
      patch.status = "finished";
      patch.finished_at = new Date().toISOString().slice(0, 10);
    }
    await supabase.from("books").update(patch).eq("id", book.id);
    setSaving(false);
    router.refresh();
  }

  async function setStatus(status: Book["status"]) {
    await supabase.from("books").update({ status }).eq("id", book.id);
    router.refresh();
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-medium truncate">{book.title}</div>
          {book.author && <div className="text-xs text-zinc-500">{book.author}</div>}
        </div>
        <select
          className="input !w-auto !py-1 text-xs"
          value={book.status}
          onChange={(e) => setStatus(e.target.value as Book["status"])}
        >
          <option value="reading">Oxunur</option>
          <option value="want">İstək</option>
          <option value="finished">Bitmiş</option>
          <option value="paused">Pauza</option>
        </select>
      </div>

      {book.total_pages ? (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>
              {page} / {book.total_pages} səh.
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-bg-elev rounded-full overflow-hidden">
            <div className="h-full bg-book" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex gap-2 mt-2">
            <input
              type="number"
              className="input !py-1 text-xs"
              value={page}
              onChange={(e) => setPage(Number(e.target.value))}
              onBlur={() => updatePage(page)}
              min={0}
              max={book.total_pages}
            />
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => updatePage(page + 10)}
              disabled={saving}
            >
              +10
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
