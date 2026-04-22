export type UserRole = "user" | "admin";

export type SubscriptionPlan = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "inactive" | "cancelled";

export type DrawType = "random" | "algorithmic";
export type DrawStatus = "draft" | "published";

export type WinnerStatus = "pending" | "approved" | "rejected";
export type PayoutStatus = "pending" | "paid";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  stripe_customer_id: string | null;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_type: SubscriptionPlan;
  status: SubscriptionStatus;
  renewal_date: string | null;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  amount_cents: number | null;
  currency: string | null;
  created_at: string;
  updated_at: string;
}

export interface Score {
  id: string;
  user_id: string;
  score: number;
  date: string;
  created_at: string;
}

export interface Draw {
  id: string;
  month: string;
  numbers: number[];
  type: DrawType;
  status: DrawStatus;
  jackpot_rollover_cents: number;
  created_at: string;
}

export interface DrawResult {
  id: string;
  draw_id: string;
  user_id: string;
  match_count: 3 | 4 | 5;
  winnings_cents: number;
  created_at: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  image: string | null;
  is_featured: boolean;
  created_at: string;
}

export interface CharityEvent {
  id: string;
  charity_id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  location: string | null;
  created_at: string;
}

export interface UserCharity {
  user_id: string;
  charity_id: string;
  contribution_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface Winner {
  id: string;
  user_id: string;
  draw_id: string;
  proof_url: string | null;
  status: WinnerStatus;
  payout_status: PayoutStatus;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  user_id: string | null;
  charity_id: string;
  amount_cents: number;
  currency: string;
  message: string | null;
  created_at: string;
}
