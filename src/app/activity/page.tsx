import PageHeader from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { Activity } from "@/lib/types";
import { format } from "date-fns";
import ActivityForm from "./ActivityForm";

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<Activity["type"], string> = {
  walk: "Yürüyüş",
  run: "Qaçış",
  workout: "İdman",
  rest: "İstirahət",
  meditation: "Meditasiya",
  other: "Digər",
};

export default async function ActivityPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: activities } = user
    ? await supabase
        .from("activities")
        .select("*")
        .order("activity_date", { ascending: false })
        .limit(50)
    : { data: null };

  const list = (activities as Activity[] | null) ?? [];

  return (
    <>
      <PageHeader title="Aktivlik və istirahət" subtitle="Yürüyüş, idman, istirahət" />
      <ActivityForm />
      <h2 className="text-sm font-semibold text-zinc-400 mt-8 mb-3">Tarixçə</h2>
      <div className="flex flex-col gap-2">
        {list.length ? (
          list.map((a) => (
            <div key={a.id} className="card flex items-center justify-between py-3">
              <div>
                <div className="text-xs text-zinc-500">
                  {format(new Date(a.activity_date), "dd MMM yyyy")}
                </div>
                <div className="text-sm font-medium">{TYPE_LABEL[a.type]}</div>
                {a.notes && <div className="text-xs text-zinc-500">{a.notes}</div>}
              </div>
              <div className="flex gap-5 text-sm text-right">
                {a.duration_minutes != null && (
                  <div>
                    <div className="text-xs text-zinc-500">Dəq</div>
                    <div>{a.duration_minutes}</div>
                  </div>
                )}
                {a.distance_km != null && (
                  <div>
                    <div className="text-xs text-zinc-500">km</div>
                    <div>{Number(a.distance_km).toFixed(1)}</div>
                  </div>
                )}
                {a.steps != null && (
                  <div>
                    <div className="text-xs text-zinc-500">addım</div>
                    <div>{a.steps.toLocaleString("az")}</div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="card text-sm text-zinc-500">Hələ aktivlik qeydi yoxdur.</div>
        )}
      </div>
    </>
  );
}
