"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";
import { Activity } from "@/lib/types";

export default function ActivityForm() {
  const router = useRouter();
  const supabase = createClient();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [type, setType] = useState<Activity["type"]>("walk");
  const [duration, setDuration] = useState("");
  const [distance, setDistance] = useState("");
  const [steps, setSteps] = useState("");
  const [intensity, setIntensity] = useState(3);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    const { error } = await supabase.from("activities").insert({
      user_id: user.id,
      activity_date: date,
      type,
      duration_minutes: duration ? Number(duration) : null,
      distance_km: distance ? Number(distance) : null,
      steps: steps ? Number(steps) : null,
      intensity,
      notes: notes || null,
    });
    setSaving(false);
    if (error) setError(error.message);
    else {
      setDuration("");
      setDistance("");
      setSteps("");
      setNotes("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={save} className="card grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
      <div>
        <label className="label">Tarix</label>
        <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label className="label">Növ</label>
        <select
          className="input"
          value={type}
          onChange={(e) => setType(e.target.value as Activity["type"])}
        >
          <option value="walk">Yürüyüş</option>
          <option value="run">Qaçış</option>
          <option value="workout">İdman</option>
          <option value="rest">İstirahət</option>
          <option value="meditation">Meditasiya</option>
          <option value="other">Digər</option>
        </select>
      </div>
      <div>
        <label className="label">Dəq.</label>
        <input className="input" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
      </div>
      <div>
        <label className="label">km</label>
        <input className="input" type="number" step="0.1" value={distance} onChange={(e) => setDistance(e.target.value)} />
      </div>
      <div>
        <label className="label">Addım</label>
        <input className="input" type="number" value={steps} onChange={(e) => setSteps(e.target.value)} />
      </div>
      <div>
        <label className="label">İntensivlik ({intensity}/5)</label>
        <input
          type="range"
          min="1"
          max="5"
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
          className="w-full accent-activity"
        />
      </div>
      <div className="col-span-2 md:col-span-5">
        <input
          className="input"
          placeholder="Qeyd"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <button type="submit" className="btn-primary justify-center" disabled={saving}>
        {saving ? "..." : "Qeyd et"}
      </button>
      {error && <div className="col-span-full text-red-400 text-sm">{error}</div>}
    </form>
  );
}
