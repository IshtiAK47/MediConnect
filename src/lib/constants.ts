export const USER_ROLES = {
  ADMIN: "admin",
  PATIENT: "patient",
  DOCTOR: "doctor",
  RECEPTIONIST: "receptionist",
  PHARMACIST: "pharmacist",
  LAB_TECHNICIAN: "lab_technician",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const APPOINTMENT_STATUSES = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CHECKED_IN: "checked_in",
  IN_CONSULTATION: "in_consultation",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  NO_SHOW: "no_show",
} as const;

export const PRESCRIPTION_STATUSES = {
  DRAFT: "draft",
  ISSUED: "issued",
  ROUTED_TO_PHARMACY: "routed_to_pharmacy",
  DISPENSED: "dispensed",
  CANCELLED: "cancelled",
} as const;

export const LAB_TEST_STATUSES = {
  REQUESTED: "requested",
  SAMPLE_COLLECTED: "sample_collected",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export const BILL_PAYMENT_STATUSES = {
  PENDING: "pending",
  PAID: "paid",
  PARTIALLY_PAID: "partially_paid",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
} as const;

export const COMMON_LAB_TESTS = [
  "Complete Blood Count (CBC)",
  "Comprehensive Metabolic Panel (CMP)",
  "Lipid Panel",
  "Thyroid Stimulating Hormone (TSH)",
  "HbA1c (Glucosylated Hemoglobin)",
  "Urinalysis",
  "Liver Function Test (LFT)",
  "Renal Function Test (RFT)",
  "ECG / Electrocardiogram",
  "Chest X-Ray",
] as const;

export const NOTIFICATION_TYPES = {
  APPOINTMENT_CONFIRMED: "appointment_confirmed",
  APPOINTMENT_CANCELLED: "appointment_cancelled",
  APPOINTMENT_REMINDER: "appointment_reminder",
  PRESCRIPTION_READY: "prescription_ready",
  PRESCRIPTION_DISPENSED: "prescription_dispensed",
  LAB_REPORT_READY: "lab_report_ready",
  BILL_GENERATED: "bill_generated",
  BILL_PAID: "bill_paid",
  GENERAL: "general",
} as const;

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

export const ROLE_DASHBOARD_PATHS: Record<string, string> = {
  admin: "/admin/dashboard",
  patient: "/patient/dashboard",
  doctor: "/doctor/dashboard",
  receptionist: "/receptionist/dashboard",
  pharmacist: "/pharmacist/dashboard",
  lab_technician: "/lab/dashboard",
};

export const ROLE_LABELS: Record<string, string> = {
  admin: "System Administrator",
  patient: "Patient",
  doctor: "Doctor",
  receptionist: "Receptionist",
  pharmacist: "Pharmacist",
  lab_technician: "Lab Technician",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  checked_in: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  in_consultation: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  no_show: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  draft: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  issued: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  routed_to_pharmacy: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  dispensed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  requested: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  sample_collected: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  in_progress: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  paid: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  partially_paid: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  refunded: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
};
