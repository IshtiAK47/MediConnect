export { default as User } from "./User";
export { default as Patient } from "./Patient";
export { default as Doctor } from "./Doctor";
export { default as Appointment } from "./Appointment";
export { default as Prescription } from "./Prescription";
export { default as MedicineInventory } from "./MedicineInventory";
export { default as LabTest } from "./LabTest";
export { default as Bill } from "./Bill";
export { default as Notification } from "./Notification";

export type { IUser } from "./User";
export type { IPatient, IMedicalHistoryEntry } from "./Patient";
export type { IDoctor, IAvailabilitySlot } from "./Doctor";
export type { IAppointment, AppointmentStatus } from "./Appointment";
export type { IPrescription, IPrescriptionItem, PrescriptionStatus } from "./Prescription";
export type { IMedicineInventory } from "./MedicineInventory";
export type { ILabTest, LabTestStatus } from "./LabTest";
export type { IBill, IBillLineItem, BillPaymentStatus } from "./Bill";
export type { INotification, NotificationType } from "./Notification";
