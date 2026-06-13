export type ApplicationType = "internship" | "research" | "new_grad" | "co_op";

export type ApplicationStatus =
  | "applied"
  | "phone_screen"
  | "interview"
  | "final_round"
  | "offer"
  | "rejected"
  | "withdrawn";

export interface InternshipApplication {
  id: string;
  company: string;
  role: string;
  type: ApplicationType;
  status: ApplicationStatus;
  applied_date: string;
  notes: string | null;
  url: string | null;
  created_at: string;
  updated_at: string;
}
