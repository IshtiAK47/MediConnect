"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, Calendar, FileText, Pill, FlaskConical,
  Users, ClipboardList, DollarSign, Bell, Settings,
  LogOut, Heart, X, ChevronRight, Stethoscope, UserCog,
  Package, CheckSquare, Beaker
} from "lucide-react";
import { cn, getInitials, generateAvatarColor, ROLE_LABELS } from "@/lib";

interface SidebarProps {
  role: string;
  userName: string;
  userEmail: string;
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS: Record<string, { label: string; href: string; icon: React.ElementType }[]> = {
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "User Management", href: "/admin/users", icon: Users },
    { label: "Add Staff Member", href: "/admin/staff/new", icon: UserCog },
  ],
  patient: [
    { label: "Dashboard", href: "/patient/dashboard", icon: LayoutDashboard },
    { label: "My Profile", href: "/patient/profile", icon: UserCog },
    { label: "Appointments", href: "/patient/appointments", icon: Calendar },
    { label: "Prescriptions", href: "/patient/prescriptions", icon: Pill },
    { label: "Lab Reports", href: "/patient/reports", icon: FlaskConical },
    { label: "Bills & Payments", href: "/patient/bills", icon: DollarSign },
    { label: "Notifications", href: "/patient/notifications", icon: Bell },
  ],
  doctor: [
    { label: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard },
    { label: "Today's Schedule", href: "/doctor/schedule", icon: Calendar },
    { label: "Patients", href: "/doctor/patients", icon: Users },
    { label: "Write Prescription", href: "/doctor/prescriptions/new", icon: FileText },
    { label: "Lab Requests", href: "/doctor/lab-requests", icon: Beaker },
    { label: "Availability", href: "/doctor/availability", icon: Settings },
    { label: "Notifications", href: "/doctor/notifications", icon: Bell },
  ],
  receptionist: [
    { label: "Dashboard", href: "/receptionist/dashboard", icon: LayoutDashboard },
    { label: "Appointments", href: "/receptionist/appointments", icon: Calendar },
    { label: "Patients", href: "/receptionist/patients", icon: Users },
    { label: "Register Patient", href: "/receptionist/patients/register", icon: UserCog },
    { label: "Billing", href: "/receptionist/billing", icon: DollarSign },
    { label: "Notifications", href: "/receptionist/notifications", icon: Bell },
  ],
  pharmacist: [
    { label: "Dashboard", href: "/pharmacist/dashboard", icon: LayoutDashboard },
    { label: "Prescription Queue", href: "/pharmacist/queue", icon: ClipboardList },
    { label: "Medicine Inventory", href: "/pharmacist/inventory", icon: Package },
    { label: "Notifications", href: "/pharmacist/notifications", icon: Bell },
  ],
  lab_technician: [
    { label: "Dashboard", href: "/lab/dashboard", icon: LayoutDashboard },
    { label: "Pending Tests", href: "/lab/requests", icon: FlaskConical },
    { label: "Completed Tests", href: "/lab/completed", icon: CheckSquare },
    { label: "Notifications", href: "/lab/notifications", icon: Bell },
  ],
};

export default function Sidebar({ role, userName, userEmail, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const navItems = NAV_ITEMS[role] || [];
  const initials = getInitials(userName.split(" ")[0] || "U", userName.split(" ")[1] || "");
  const avatarColor = generateAvatarColor(userName);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col transition-transform duration-300 ease-in-out",
          "w-64",
          "lg:relative lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <div>
              <p className="font-bold text-sm text-gray-900 dark:text-white">MediConnect</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{ROLE_LABELS[role] || role}</p>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group",
                  isActive
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                )}
              >
                <item.icon className={cn("w-4.5 h-4.5 flex-shrink-0", isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300")} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-blue-500" />}
              </Link>
            );
          })}
        </nav>

        {/* User profile footer */}
        <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0", avatarColor)}>
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{userName}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{userEmail}</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors mt-1"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
