import PageHeader from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { Meal } from "@/lib/types";
import { format } from "date-fns";
import MealForm from "./MealForm";

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<NonNullable<Meal["meal_type"]>, string> = {
  breakfast: "Səhər",
  lunch: "Nahar",
  dinner: "Şam",
  snack: "Qəlyanaltı",
};

export default async function NutritionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const today = format(new Date(), "yyyy-MM-dd");
  const { data: meals } = user
    ? await supabase
        .from("meals")
        .select("*")
        .order("meal_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: null };

  const list = (meals as Meal[] | null) ?? [];
  const todayMeals = list.filter((m) => m.meal_date === today);
  const totals = todayMeals.reduce(
    (s, m) => ({
      cal: s.cal + (m.calories ?? 0),
      p: s.p + Number(m.protein_g ?? 0),
      c: s.c + Number(m.carbs_g ?? 0),
      f: s.f + Number(m.fat_g ?? 0),
    }),
    { cal: 0, p: 0, c: 0, f: 0 },
  );

  return (
    <>
      <PageHeader title="Qidalanma" subtitle="AI yeməyini analiz edib kalori hesablayır" />

      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="card !p-3">
          <div className="text-xs text-zinc-500">Bu gün kalori</div>
          <div className="text-xl font-semibold">{totals.cal}</div>
        </div>
        <div className="card !p-3">
          <div className="text-xs text-zinc-500">Protein</div>
          <div className="text-xl font-semibold">{totals.p.toFixed(0)}g</div>
        </div>
        <div className="card !p-3">
          <div className="text-xs text-zinc-500">Karbo</div>
          <div className="text-xl font-semibold">{totals.c.toFixed(0)}g</div>
        </div>
        <div className="card !p-3">
          <div className="text-xs text-zinc-500">Yağ</div>
          <div className="text-xl font-semibold">{totals.f.toFixed(0)}g</div>
        </div>
      </div>

      <MealForm />

      <h2 className="text-sm font-semibold text-zinc-400 mt-8 mb-3">Yemək qeydləri</h2>
      <div className="flex flex-col gap-2">
        {list.length ? (
          list.map((m) => (
            <div key={m.id} className="card flex items-center justify-between py-3">
              <div className="min-w-0">
                <div className="text-xs text-zinc-500">
                  {format(new Date(m.meal_date), "dd MMM")} ·{" "}
                  {m.meal_type ? TYPE_LABEL[m.meal_type] : "—"}
                </div>
                <div className="text-sm">{m.description}</div>
              </div>
              <div className="text-right text-xs">
                <div className="font-medium text-food">{m.calories ?? "—"} kcal</div>
                <div className="text-zinc-500">
                  P{Number(m.protein_g ?? 0).toFixed(0)} · K{Number(m.carbs_g ?? 0).toFixed(0)} ·
                  Y{Number(m.fat_g ?? 0).toFixed(0)}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card text-sm text-zinc-500">Hələ qida qeydi yoxdur.</div>
        )}
      </div>
    </>
  );
}
