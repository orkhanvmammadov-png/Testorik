import PageHeader from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { Book } from "@/lib/types";
import BookForm from "./BookForm";
import BookCard from "./BookCard";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<Book["status"], string> = {
  reading: "Oxunur",
  want: "İstək",
  finished: "Bitmiş",
  paused: "Dayandırılıb",
};

export default async function BooksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: books } = user
    ? await supabase.from("books").select("*").order("created_at", { ascending: false })
    : { data: null };

  const grouped: Record<Book["status"], Book[]> = {
    reading: [],
    want: [],
    finished: [],
    paused: [],
  };
  (books as Book[] | null)?.forEach((b) => grouped[b.status].push(b));

  return (
    <>
      <PageHeader title="Kitablar" subtitle="Oxu siyahısı və proqres" />
      <BookForm />
      {(Object.keys(grouped) as Book["status"][]).map((status) =>
        grouped[status].length ? (
          <section key={status} className="mt-6">
            <h2 className="text-sm font-semibold text-zinc-400 mb-3">
              {STATUS_LABEL[status]} ({grouped[status].length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {grouped[status].map((b) => (
                <BookCard key={b.id} book={b} />
              ))}
            </div>
          </section>
        ) : null,
      )}
      {!books?.length && (
        <div className="card text-sm text-zinc-500 mt-4">Hələ kitab əlavə etməmisən.</div>
      )}
    </>
  );
}
