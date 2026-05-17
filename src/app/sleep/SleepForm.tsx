"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";

export default function SleepForm() {
  const router = useRouter();
  const supabase = createClient();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [bedtime, setBedtime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [quality, setQuality] = useState(7);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function computeDuration(): number {
    const [bh, bm] = bedtime.split(":").map(Number);
    const [wh, wm] = wakeTime.split(":").map(Number);
    let mins = wh * 60 + wm - (bh * 60 + bm);
    if (mins < 0) mins += 24 * 60;
    return mins;
  }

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
    const bed = new Date(`${date}T${bedtime}:00`);
    const wake = new Date(`${date}T${wakeTime}:00`);
    if (wake <= bed) wake.setDate(wake.getDate() + 1);

    const { error } = await supabase.from("sleep_entries").insert({
      user_id: user.id,
      sleep_date: date,
      bedtime: bed.toISOString(),
      wake_time: wake.toISOString(),
      duration_minutes: computeDuration(),
      quality,
      notes: notes || null,
    });
    setSaving(false);
    if (error) setError(error.message);
    else {
      setNotes("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={save} className="card grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
      <div>
        <label className="label">Tarix</label>
        <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label className="label">Yatma</label>
        <input className="input" type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)} />
      </div>
      <div>
        <label className="label">Oyanma</label>
        <input className="input" type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
      </div>
      <div>
        <label className="label">Keyfiyyət ({quality}/10)</label>
        <input
          className="w-full accent-sleep"
          type="range"
          min="1"
          max="10"
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
        />
      </div>
      <button type="submit" className="btn-primary justify-center" disabled={saving}>
        {saving ? "..." : "Qeyd et"}
      </button>
      <div className="md:col-span-5">
        <input
          className="input"
          placeholder="Qeyd (istəyə bağlı)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      {error && <div className="md:col-span-5 text-red-400 text-sm">{error}</div>}
    </form>
  );
}
