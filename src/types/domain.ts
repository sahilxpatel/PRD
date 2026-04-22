import type { DrawType } from "@/types/database";

export interface ScoreInput {
  score: number;
  date: string;
}

export interface CharityInput {
  name: string;
  description: string;
  image?: string | null;
  is_featured?: boolean;
}

export interface DrawRunInput {
  mode: DrawType;
  algorithm?: "most" | "least";
  publish?: boolean;
}

export interface DrawRunResult {
  draw_id: string;
  month: string;
  numbers: number[];
  status: "draft" | "published";
  rollover_cents: number;
  mode: DrawType;
  algorithm?: "most" | "least";
  is_simulation: boolean;
  total_pool_cents: number;
  winners: { match5: number; match4: number; match3: number };
  payouts: { match5: number; match4: number; match3: number };
}
