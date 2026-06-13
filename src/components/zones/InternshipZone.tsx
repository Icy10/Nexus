"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

type ApplicationType = "internship" | "research" | "new_grad" | "co_op";
type ApplicationStatus =
  | "to_apply"
  | "applied"
  | "phone_screen"
  | "interview"
  | "final_round"
  | "offer"
  | "rejected"
  | "withdrawn";

type InternshipApplication = {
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
};

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  to_apply: "#94a3b8",
  applied: "#60a5fa",
  phone_screen: "#fbbf24",
  interview: "#a78bfa",
  final_round: "#fb923c",
  offer: "#4ade80",
  rejected: "#f87171",
  withdrawn: "#71717a",
};

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  to_apply: "To Apply",
  applied: "Applied",
  phone_screen: "Phone Screen",
  interview: "Interview",
  final_round: "Final Round",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

const TYPE_LABELS: Record<ApplicationType, string> = {
  internship: "Internship",
  research: "Research",
  new_grad: "New Grad",
  co_op: "Co-op",
};

const IN_PROGRESS_STATUSES: ApplicationStatus[] = [
  "applied",
  "phone_screen",
  "interview",
  "final_round",
];

const TYPE_OPTIONS: ApplicationType[] = ["internship", "research", "new_grad", "co_op"];
const STATUS_OPTIONS: ApplicationStatus[] = [
  "to_apply",
  "applied",
  "phone_screen",
  "interview",
  "final_round",
  "offer",
  "rejected",
  "withdrawn",
];

const EMPTY_FORM = {
  company: "",
  role: "",
  type: "internship" as ApplicationType,
  status: "to_apply" as ApplicationStatus,
  applied_date: "",
  notes: "",
  url: "",
};

export default function InternshipZone() {
  const [applications, setApplications] = useState<InternshipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  async function fetchApplications() {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("internship_applications")
      .select("*")
      .order("applied_date", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setApplications(data ?? []);
    }
    setLoading(false);
  }

  async function handleDelete(application: InternshipApplication) {
    const confirmed = window.confirm(
      `Remove ${application.company} — ${application.role} from Nexus?`
    );
    if (!confirmed) return;

    const { error } = await supabase
      .from("internship_applications")
      .delete()
      .eq("id", application.id);

    if (error) {
      setError(error.message);
      return;
    }

    fetchApplications();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const { error } = await supabase.from("internship_applications").insert({
      company: form.company,
      role: form.role,
      type: form.type,
      status: form.status,
      applied_date: form.applied_date,
      notes: form.notes || null,
      url: form.url || null,
    });

    if (error) {
      setSubmitError(error.message);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    setIsModalOpen(false);
    setForm(EMPTY_FORM);
    fetchApplications();
  }

  const toApply = applications.filter((app) => app.status === "to_apply").length;
  const inProgress = applications.filter((app) =>
    IN_PROGRESS_STATUSES.includes(app.status)
  ).length;
  const offers = applications.filter((app) => app.status === "offer").length;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-50">Internship Applications</h2>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-md bg-zinc-50 px-3 py-1.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200"
        >
          Add Application
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <SummaryStat label="To Apply" value={toApply} />
        <SummaryStat label="In Progress" value={inProgress} />
        <SummaryStat label="Offers" value={offers} />
      </div>

      <div className="mt-4">
        {loading && <p className="text-sm text-zinc-400">Loading applications...</p>}
        {error && <p className="text-sm text-red-400">Error: {error}</p>}
        {!loading && !error && applications.length === 0 && (
          <p className="text-sm text-zinc-400">No applications yet.</p>
        )}

        {!loading && !error && applications.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {applications.map((app) => (
              <ApplicationCard key={app.id} application={app} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <AddApplicationModal
          form={form}
          setForm={setForm}
          onSubmit={handleSubmit}
          onClose={() => {
            setIsModalOpen(false);
            setSubmitError(null);
          }}
          submitting={submitting}
          submitError={submitError}
        />
      )}
    </div>
  );
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2">
      <p className="text-xs text-zinc-400">{label}</p>
      <p className="text-xl font-semibold text-zinc-50">{value}</p>
    </div>
  );
}

function ApplicationCard({
  application,
  onDelete,
}: {
  application: InternshipApplication;
  onDelete: (application: InternshipApplication) => void;
}) {
  const statusColor = STATUS_COLORS[application.status];

  return (
    <div className="relative rounded-md border border-zinc-800 bg-zinc-950 p-3">
      {application.status === "to_apply" && (
        <button
          type="button"
          onClick={() => onDelete(application)}
          aria-label="Delete application"
          className="absolute right-2 top-2 rounded-md p-1 text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <TrashIcon />
        </button>
      )}
      <div className="flex items-start justify-between gap-2 pr-6">
        <div>
          <p className="font-medium text-zinc-50">{application.company}</p>
          <p className="text-sm text-zinc-400">{application.role}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300">
          {TYPE_LABELS[application.type]}
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-xs font-medium text-zinc-950"
          style={{ backgroundColor: statusColor }}
        >
          {STATUS_LABELS[application.status]}
        </span>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Applied {new Date(application.applied_date).toLocaleDateString()}
      </p>
      {application.notes && (
        <p className="mt-2 text-sm text-zinc-400">{application.notes}</p>
      )}
      {application.url && (
        <a
          href={application.url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-sm text-blue-400 hover:underline"
        >
          View posting
        </a>
      )}
    </div>
  );
}

function TrashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function AddApplicationModal({
  form,
  setForm,
  onSubmit,
  onClose,
  submitting,
  submitError,
}: {
  form: typeof EMPTY_FORM;
  setForm: (form: typeof EMPTY_FORM) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-zinc-50">Add Application</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 transition hover:text-zinc-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <Field label="Company">
            <input
              required
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-50 outline-none focus:border-zinc-500"
            />
          </Field>

          <Field label="Role">
            <input
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-50 outline-none focus:border-zinc-500"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as ApplicationType })
                }
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-50 outline-none focus:border-zinc-500"
              >
                {TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {TYPE_LABELS[option]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ApplicationStatus })
                }
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-50 outline-none focus:border-zinc-500"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {STATUS_LABELS[option]}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Applied Date">
            <input
              required
              type="date"
              value={form.applied_date}
              onChange={(e) => setForm({ ...form, applied_date: e.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-50 outline-none focus:border-zinc-500"
            />
          </Field>

          <Field label="URL (optional)">
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-50 outline-none focus:border-zinc-500"
            />
          </Field>

          <Field label="Notes (optional)">
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-50 outline-none focus:border-zinc-500"
            />
          </Field>

          {submitError && <p className="text-sm text-red-400">Error: {submitError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-zinc-50 px-3 py-1.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-400">{label}</span>
      {children}
    </label>
  );
}
