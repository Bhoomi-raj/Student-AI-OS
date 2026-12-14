
export const applicationStatuses = [
  { label: "Saved", value: "saved" },
  { label: "Applied", value: "applied" },
  { label: "Assessment", value: "assessment" },
  { label: "Interview", value: "interview" },
  { label: "Offer", value: "offer" },
  { label: "Accepted", value: "accepted" },
  { label: "Rejected", value: "rejected" },
  { label: "Withdrawn", value: "withdrawn" },
];

export const applicationTypes = [
  { label: "Internship", value: "internship" },
  { label: "Full Time", value: "full_time" },
  { label: "Part Time", value: "part_time" },
  { label: "Contract", value: "contract" },
];

export const workModes = [
  { label: "On Site", value: "onsite" },
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
];

export const applicationSources = [
  { label: "Company Website", value: "company" },
  { label: "LinkedIn", value: "linkedin" },
  { label: "Internshala", value: "internshala" },
  { label: "Referral", value: "referral" },
  { label: "Campus Placement", value: "campus" },
  { label: "Other", value: "other" },
];

export const applicationStatusVariants = {
  saved: "neutral",
  applied: "primary",
  assessment: "info",
  interview: "warning",
  offer: "success",
  accepted: "success",
  rejected: "danger",
  withdrawn: "neutral",
};

export const applicationStatusColors = {
  saved: "#94A3B8",
  applied: "#2563EB",
  assessment: "#7C3AED",
  interview: "#D97706",
  offer: "#059669",
  accepted: "#047857",
  rejected: "#DC2626",
  withdrawn: "#64748B",
};

export const initialApplicationForm = {
  company: "",
  role: "",
  type: "internship",
  location: "",
  workMode: "onsite",
  compensation: "",
  source: "company",
  status: "saved",
  applicationUrl: "",
  appliedDate: "",
  deadline: "",
  interviewDate: "",
  followUpDate: "",
  recruiterName: "",
  recruiterEmail: "",
  notes: "",
};
