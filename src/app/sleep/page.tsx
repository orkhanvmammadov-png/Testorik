import PageHeader from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { SleepEntry } from "@/lib/types";
import { format } from "date-fns";
import SleepForm from "./SleepForm";

export const dynamic = "force-dynamic";

export default async function SleepPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: entries } = user
    ? await supabase
        .from("sleep_entries")
        .select("*")
        .order("sleep_date", { ascending: false })
        .limit(30)
    : { data: null };

  return (
    <>
      <PageHeader title="Yuxu rejimi" subtitle="Yatma, oyanma və keyfiyyəti izlə" />
      <SleepForm />
      <h2 className="text-sm font-semibold text-zinc-400 mt-8 mb-3">Son 30 gün</h2>
      <div className="flex flex-col gap-2">
        {(entries as SleepEntry[] | null)?.length ? (
          (entries as SleepEntry[]).map((e) => (
            <div
              key={e.id}
              className="card flex items-center justify-between py-3"
            >
              <div>
                <div className="text-sm font-medium">
                  {format(new Date(e.sleep_date), "dd MMM yyyy")}
                </div>
                {e.notes && <div className="text-xs text-zinc-500 mt-0.5">{e.notes}</div>}
              </div>
              <div className="flex gap-6 text-sm">
                <div>
                  <div className="text-xs text-zinc-500">Müddət</div>
                  <div>
                    {e.duration_minutes
                      ? `${Math.floor(e.duration_minutes / 60)}s ${e.duration_minutes % 60}d`
                      : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500">Keyfiyyət</div>
                  <div>{e.quality ? `${e.quality}/10` : "—"}</div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card text-sm text-zinc-500">Hələ qeyd yoxdur.</div>
        )}
      </div>
    </>
  );
}
