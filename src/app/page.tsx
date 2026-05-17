import { Moon, BookOpen, UtensilsCrossed, Footprints, Flame } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import StatCard from "@/components/StatCard";
import PageHeader from "@/components/PageHeader";
import { format, subDays } from "date-fns";

export const dynamic = "force-dynamic";

async function getStats() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const today = format(new Date(), "yyyy-MM-dd");
  const weekAgo = format(subDays(new Date(), 7), "yyyy-MM-dd");

  const [sleep, books, meals, activities] = await Promise.all([
    supabase
      .from("sleep_entries")
      .select("duration_minutes, quality")
      .gte("sleep_date", weekAgo)
      .order("sleep_date", { ascending: false }),
    supabase.from("books").select("id, status").eq("status", "reading"),
    supabase.from("meals").select("calories").eq("meal_date", today),
    supabase
      .from("activities")
      .select("duration_minutes, steps")
      .gte("activity_date", weekAgo),
  ]);

  const avgSleep = sleep.data?.length
    ? Math.round(
        (sleep.data.reduce((s, e) => s + (e.duration_minutes ?? 0), 0) /
          sleep.data.length /
          60) *
          10,
      ) / 10
    : 0;
  const todayCalories = meals.data?.reduce((s, m) => s + (m.calories ?? 0), 0) ?? 0;
  const weekSteps = activities.data?.reduce((s, a) => s + (a.steps ?? 0), 0) ?? 0;

  return {
    avgSleep,
    readingCount: books.data?.length ?? 0,
    todayCalories,
    weekSteps,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <>
      <PageHeader
        title="Salam, Orkhan 👋"
        subtitle="Bu gün həyatın hansı sahəsinə fokuslanırsan?"
      />

      {!stats ? (
        <div className="card text-center py-12">
          <h2 className="text-lg font-semibold mb-2">Supabase qoşulmayıb</h2>
          <p className="text-sm text-zinc-500 mb-4">
            <code className="text-accent">.env.local</code> faylına Supabase açarlarını əlavə
            edib istifadəçi ilə qeydiyyatdan keç.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Orta yuxu (7 gün)"
              value={`${stats.avgSleep} st`}
              hint="hədəf: 7-8 saat"
              icon={<Moon size={18} />}
              accent="text-sleep"
            />
            <StatCard
              label="Oxunan kitablar"
              value={stats.readingCount}
              hint="hazırda davam edir"
              icon={<BookOpen size={18} />}
              accent="text-book"
            />
            <StatCard
              label="Bu gün kalori"
              value={stats.todayCalories}
              hint="kcal"
              icon={<UtensilsCrossed size={18} />}
              accent="text-food"
            />
            <StatCard
              label="Həftəlik addım"
              value={stats.weekSteps.toLocaleString("az")}
              hint="son 7 gün"
              icon={<Footprints size={18} />}
              accent="text-activity"
            />
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <Flame size={18} className="text-accent" />
              <h2 className="font-semibold">Bu günün təklifi</h2>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              AI Köməkçi səhifəsinə keç və günün məlumatlarını analiz etdir. Yuxu, qidalanma və
              aktivlik datasını əsas alıb sənə şəxsi tövsiyə verəcək.
            </p>
          </div>
        </>
      )}
    </>
  );
}
