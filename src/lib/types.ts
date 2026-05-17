export type SleepEntry = {
  id: string;
  user_id: string;
  sleep_date: string;
  bedtime: string | null;
  wake_time: string | null;
  duration_minutes: number | null;
  quality: number | null;
  notes: string | null;
  created_at: string;
};

export type Book = {
  id: string;
  user_id: string;
  title: string;
  author: string | null;
  total_pages: number | null;
  current_page: number;
  status: "want" | "reading" | "finished" | "paused";
  rating: number | null;
  notes: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
};

export type Meal = {
  id: string;
  user_id: string;
  meal_date: string;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack" | null;
  description: string;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  ai_analyzed: boolean;
  created_at: string;
};

export type Activity = {
  id: string;
  user_id: string;
  activity_date: string;
  type: "walk" | "run" | "workout" | "rest" | "meditation" | "other";
  duration_minutes: number | null;
  distance_km: number | null;
  steps: number | null;
  intensity: number | null;
  notes: string | null;
  created_at: string;
};

export type AIMessage = {
  id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  context_module: string | null;
  created_at: string;
};
