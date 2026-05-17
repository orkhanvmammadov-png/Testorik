"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";
import { Sparkles } from "lucide-react";

type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export default function MealForm() {
  const router = useRouter();
  const supabase = createClient();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [type, setType] = useState<MealType>("lunch");
  const [description, setDescription] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [aiAnalyzed, setAiAnalyzed] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function analyze() {
    if (!description.trim()) return;
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/meals/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCalories(String(data.calories ?? ""));
      setProtein(String(data.protein_g ?? ""));
      setCarbs(String(data.carbs_g ?? ""));
      setFat(String(data.fat_g ?? ""));
      setAiAnalyzed(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analiz xətası");
    } finally {
      setAnalyzing(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Auth lazımdır");
      setSaving(false);
      return;
    }
    const { error } = await supabase.from("meals").insert({
      user_id: user.id,
      meal_date: date,
      meal_type: type,
      description,
      calories: calories ? Number(calories) : null,
      protein_g: protein ? Number(protein) : null,
      carbs_g: carbs ? Number(carbs) : null,
      fat_g: fat ? Number(fat) : null,
      ai_analyzed: aiAnalyzed,
    });
    setSaving(false);
    if (error) setError(error.message);
    else {
      setDescription("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
      setAiAnalyzed(false);
      router.refresh();
    }
  }

  return (
    <form onSubmit={save} className="card flex flex-col gap-3">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="label">Tarix</label>
          <input
            className="input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Növ</label>
          <select
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value as MealType)}
          >
            <option value="breakfast">Səhər</option>
            <option value="lunch">Nahar</option>
            <option value="dinner">Şam</option>
            <option value="snack">Qəlyanaltı</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="label">Yemək (məs: 200g toyuq döşü, düyü, salat)</label>
          <input
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="btn-ghost text-xs"
          onClick={analyze}
          disabled={!description || analyzing}
        >
          <Sparkles size={14} />
          {analyzing ? "Analiz olunur..." : "AI ilə analiz et"}
        </button>
        {aiAnalyzed && (
          <span className="text-xs text-accent">✓ AI tərəfindən doldurulub</span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-3">
        <input
          className="input"
          placeholder="Kalori"
          type="number"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
        />
        <input
          className="input"
          placeholder="Protein g"
          type="number"
          step="0.1"
          value={protein}
          onChange={(e) => setProtein(e.target.value)}
        />
        <input
          className="input"
          placeholder="Karbo g"
          type="number"
          step="0.1"
          value={carbs}
          onChange={(e) => setCarbs(e.target.value)}
        />
        <input
          className="input"
          placeholder="Yağ g"
          type="number"
          step="0.1"
          value={fat}
          onChange={(e) => setFat(e.target.value)}
        />
      </div>

      <button type="submit" className="btn-primary justify-center" disabled={saving}>
        {saving ? "..." : "Qeyd et"}
      </button>
      {error && <div className="text-red-400 text-sm">{error}</div>}
    </form>
  );
}
