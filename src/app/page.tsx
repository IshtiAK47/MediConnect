import Link from "next/link";
import {
  Heart, Shield, Clock, Users, Stethoscope, FlaskConical,
  Pill, FileText, ChevronRight, Star, Phone, Mail, MapPin,
  Activity, Brain, Calendar, CheckCircle2
} from "lucide-react";
import { auth } from "@/auth";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { User, Doctor, Appointment } from "@/models";

async function getPublicStats() {
  try {
    await connectDB();
    const [patients, doctors, appointments] = await Promise.all([
      User.countDocuments({ role: "patient", isActive: true }),
      User.countDocuments({ role: "doctor", isActive: true }),
      Appointment.countDocuments({ status: "completed" }),
    ]);
    return { patients, doctors, appointments };
  } catch {
    return { patients: 1240, doctors: 48, appointments: 8930 };
  }
}

async function getDoctors() {
  try {
    await connectDB();
    const doctorUsers = await User.find({ role: "doctor", isActive: true }).limit(3).lean();
    const userIds = doctorUsers.map((u) => u._id);
    const profiles = await Doctor.find({ userId: { $in: userIds } }).lean();
    const profileMap = Object.fromEntries(profiles.map((p) => [p.userId.toString(), p]));
    return doctorUsers.map((u) => ({ ...u, profile: profileMap[u._id.toString()] }));
  } catch {
    return [];
  }
}

export default async function LandingPage() {
  const session = await auth();
  const stats = await getPublicStats();
  const doctors = await getDoctors();

  const services = [
    { icon: Stethoscope, title: "General Consultation", desc: "Expert consultations with experienced physicians for all your health concerns.", color: "from-blue-500 to-blue-600" },
    { icon: Heart, title: "Cardiology", desc: "Comprehensive cardiac care with advanced diagnostics and treatment.", color: "from-red-500 to-rose-600" },
    { icon: FlaskConical, title: "Laboratory Services", desc: "State-of-the-art lab facilities with fast, accurate results.", color: "from-purple-500 to-purple-600" },
    { icon: Pill, title: "Pharmacy", desc: "Fully-stocked pharmacy with prescription and OTC medications.", color: "from-green-500 to-emerald-600" },
    { icon: Brain, title: "Neurology", desc: "Specialized neurological care and brain health management.", color: "from-indigo-500 to-indigo-600" },
    { icon: Shield, title: "Emergency Care", desc: "24/7 emergency services with rapid response teams.", color: "from-orange-500 to-amber-600" },
  ];

  const testimonials = [
    { name: "Rahat Ahmed", role: "Patient", text: "MediConnect transformed my healthcare experience. Booking appointments online and getting prescription updates is so convenient!", rating: 5 },
    { name: "Sumaiya Kabir", role: "Patient", text: "The AI assistant helped me understand my symptoms and guided me to the right specialist. Excellent service!", rating: 5 },
    { name: "Farhan Hasan", role: "Patient", text: "The lab report system is fantastic. I got notified immediately when my results were ready. Highly recommended!", rating: 5 },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">MediConnect</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#services" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Services</a>
              <a href="#doctors" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Doctors</a>
              <a href="#testimonials" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Reviews</a>
              <a href="#contact" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Contact</a>
            </div>
            <div className="flex items-center gap-3">
              {session ? (
                <Link
                  href={ROLE_DASHBOARD_PATHS[session.user.role] || "/login"}
                  className="px-4 py-2 text-sm font-medium text-white gradient-primary rounded-lg hover:opacity-90 transition-opacity"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 transition-colors">
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="px-4 py-2 text-sm font-medium text-white gradient-primary rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-20 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-950 dark:to-blue-950/20" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-blue-200/30 dark:bg-blue-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-200/30 dark:bg-indigo-900/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold rounded-full mb-6">
                <Activity className="w-3.5 h-3.5" />
                AI-Powered Healthcare Platform
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight tracking-tight">
                Modern Healthcare,{" "}
                <span className="text-gradient">Smarter Care</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed max-w-lg">
                MediConnect brings together patients, doctors, pharmacists, and lab technicians
                in one seamless platform. Book appointments, track prescriptions, and get
                AI-powered health guidance — all in one place.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 text-white font-semibold gradient-primary rounded-xl hover:opacity-90 transition-all hover:shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5"
                >
                  Book Appointment
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 px-6 py-3 text-gray-700 dark:text-gray-300 font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Our Services
                </a>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap items-center gap-6 mt-10 pt-8 border-t border-gray-100 dark:border-gray-800">
                {[
                  { icon: Shield, text: "HIPAA Compliant" },
                  { icon: CheckCircle2, text: "Board Certified Doctors" },
                  { icon: Clock, text: "24/7 AI Support" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Icon className="w-4 h-4 text-blue-500" />
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-2 gap-4 animate-slide-up">
              <div className="col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 hover:shadow-2xl transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.patients.toLocaleString()}+</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Registered Patients</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 hover:shadow-2xl transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-3">
                  <Stethoscope className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.doctors}+</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Expert Doctors</p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 hover:shadow-2xl transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-3">
                  <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.appointments.toLocaleString()}+</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Consultations Done</p>
              </div>
              <div className="col-span-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
                <div className="flex items-center gap-3 mb-2">
                  <Brain className="w-6 h-6" />
                  <span className="font-semibold">AI Health Assistant</span>
                </div>
                <p className="text-sm text-blue-100">Get instant symptom guidance and health advice powered by advanced AI.</p>
                <div className="mt-3 flex items-center gap-1 text-xs text-blue-200">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  Available 24/7
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Comprehensive Medical Services
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              From primary care to specialized treatment, we provide a full spectrum of
              medical services to keep you and your family healthy.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.title}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <service.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{service.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors Section */}
      <section id="doctors" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Meet Our Expert Doctors
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Our team of highly qualified physicians is dedicated to providing
              personalized, evidence-based care.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {doctors.length > 0 ? doctors.map((doctor: any) => (
              <div
                key={doctor._id.toString()}
                className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 h-32 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {doctor.firstName.charAt(0)}{doctor.lastName.charAt(0)}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Dr. {doctor.firstName} {doctor.lastName}
                  </h3>
                  <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-2">
                    {doctor.profile?.specialization || "General Medicine"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                    {doctor.profile?.experience || 0} years experience • {doctor.profile?.department || ""}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                    {doctor.profile?.bio || "Dedicated healthcare professional."}
                  </p>
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      ৳{doctor.profile?.consultationFee || 0} / visit
                    </span>
                    <Link
                      href="/register"
                      className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1"
                    >
                      Book Now <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            )) : (
              // Placeholder doctors when DB not seeded
              ["General Medicine", "Dermatology", "Cardiology"].map((spec, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 h-32 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
                      <Stethoscope className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2 w-2/3" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/2" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-gradient-to-br from-blue-600 to-indigo-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              What Our Patients Say
            </h2>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto">
              Real stories from real patients who trust MediConnect for their healthcare.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
              >
                <div className="flex mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-white text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{t.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{t.name}</p>
                    <p className="text-blue-200 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Get In Touch</h2>
            <p className="text-gray-600 dark:text-gray-400">We're here to help you 24/7</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {[
              { icon: Phone, label: "Phone", value: "+880 1700 000000" },
              { icon: Mail, label: "Email", value: "info@mediconnect.hospital" },
              { icon: MapPin, label: "Address", value: "Dhaka, Bangladesh" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="text-center">
                <div className="w-12 h-12 mx-auto rounded-xl gradient-primary flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{label}</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-gray-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
                <Heart className="w-3.5 h-3.5 text-white fill-white" />
              </div>
              <span className="font-bold text-white">MediConnect</span>
            </div>
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} MediConnect. All rights reserved. | Unified Hospital Management & AI-Assisted Care Platform
            </p>
            <div className="flex gap-4">
              <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">Sign In</Link>
              <Link href="/register" className="text-sm text-gray-400 hover:text-white transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
