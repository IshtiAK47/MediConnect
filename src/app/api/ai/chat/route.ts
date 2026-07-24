import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Patient, Appointment, Prescription, Bill, LabTest } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are MediConnect AI, a helpful medical assistant for patients at MediConnect Hospital Management System.

You can help with:
- Symptom triage and general health questions
- Checking appointment status
- Checking prescription status
- Checking lab report status
- Checking bill status
- Hospital FAQs
- Suggesting appropriate specialists

IMPORTANT RULES:
1. Always include this disclaimer: "⚠️ This is not a medical diagnosis. Please consult a doctor for professional medical advice."
2. Be empathetic and professional
3. Never make definitive diagnoses
4. For emergencies, always advise calling 999 (National Emergency Helpline) or visiting the nearest hospital ER
5. Use the patient data provided in the context to give accurate status updates
`;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const body = await req.json();
  const { messages } = body;

  if (!messages || !Array.isArray(messages)) {
    return buildApiError("Messages array is required", 400);
  }

  await connectDB();

  // Gather patient context if role is patient
  let patientContext = "";
  if (session.user.role === "patient") {
    const patient = await Patient.findOne({ userId: session.user.id }).lean();
    if (patient) {
      const [appointments, prescriptions, bills, labTests] = await Promise.all([
        Appointment.find({ patientId: patient._id })
          .sort({ scheduledStart: -1 })
          .limit(3)
          .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
          .lean(),
        Prescription.find({ patientId: patient._id })
          .sort({ createdAt: -1 })
          .limit(3)
          .lean(),
        Bill.find({ patientId: patient._id })
          .sort({ createdAt: -1 })
          .limit(3)
          .lean(),
        LabTest.find({ patientId: patient._id })
          .sort({ createdAt: -1 })
          .limit(3)
          .lean(),
      ]);

      patientContext = `
PATIENT CONTEXT:
- Blood Group: ${patient.bloodGroup || "Unknown"}
- Allergies: ${patient.allergies.join(", ") || "None recorded"}
- Medical History: ${patient.medicalHistory.map((h) => h.condition).join(", ") || "None"}

Recent Appointments: ${appointments
        .map(
          (a) =>
            `${new Date(a.scheduledStart).toDateString()} - Status: ${a.status}`
        )
        .join("; ") || "None"}

Recent Prescriptions: ${prescriptions
        .map((p) => `Status: ${p.status}, Items: ${p.items.length}`)
        .join("; ") || "None"}

Recent Bills: ${bills
        .map((b) => `BDT ${b.totalAmount} - ${b.paymentStatus}`)
        .join("; ") || "None"}

Recent Lab Tests: ${labTests
        .map((l) => `${l.testName} - ${l.status}`)
        .join("; ") || "None"}
`;
    }
  }

  const systemMessage = SYSTEM_PROMPT + (patientContext ? `\n${patientContext}` : "");

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemMessage },
      ...messages.slice(-10), // last 10 messages for context
    ],
    max_tokens: 1024,
    temperature: 0.7,
  });

  const reply = completion.choices[0]?.message?.content || "I'm sorry, I couldn't process your request.";

  return buildApiSuccess({ reply });
}
