
import {
  Outlet,
  Navigate,
} from "react-router-dom";

import {
  GraduationCap,
  Brain,
  CalendarDays,
  BriefcaseBusiness,
  ChartColumn,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

const features = [
  {
    icon: GraduationCap,
    title: "Academic Management",
    description: "Track attendance, exams and performance.",
  },
  {
    icon: CalendarDays,
    title: "Smart Productivity",
    description: "Manage tasks, goals and study schedules.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Career Development",
    description: "Build skills and prepare for opportunities.",
  },
  {
    icon: Brain,
    title: "Student Intelligence",
    description: "Receive personalized academic guidance.",
  },
];

export default function AuthLayout() {
  const {
    isAuthenticated,
    initializing,
  } = useAuth();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">

      {/* LEFT BRAND PANEL */}

      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 p-12 text-white lg:flex">

        <div className="flex items-center gap-3">

          <img
  src="/studiq-logo.svg"
  alt="STUDIQ logo"
  className="h-16 w-16 object-contain shrink-0"
/>

          <div>
            <h1 className="text-3xl font-bold tracking-widest">
              STUDIQ
            </h1>

            <p className="mt-1 text-sm text-blue-200">
              Your intelligent student companion
            </p>
          </div>

        </div>

        <div className="relative space-y-8">

          <div className="space-y-4">
            <h2 className="max-w-xl text-5xl font-bold leading-tight">
              Everything you need to succeed as a student.
            </h2>

            <p className="max-w-lg text-lg leading-relaxed text-blue-100">
              Manage academics, productivity, career
              preparation and intelligent study tools
              in one connected workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur"
                >
                  <Icon
                    size={24}
                    className="text-blue-300"
                  />

                  <h3 className="mt-3 text-sm font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-blue-100">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>

        <div className="flex items-center gap-2 text-sm text-blue-200">
          <ChartColumn size={18} />
          Learn smarter. Stay organized. Grow faster.
        </div>

      </section>

      {/* RIGHT AUTHENTICATION PANEL */}

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">

        <div className="w-full max-w-md">

          {/* MOBILE BRANDING */}

          <div className="mb-8 flex items-center gap-3 lg:hidden">

            <img
              src="/studiq-logo.svg"
              alt="STUDIQ logo"
              className="h-16 w-16 rounded-xl object-contain shrink-0"
            />

            <div>
              <h1 className="text-2xl font-bold tracking-wider">
                STUDIQ
              </h1>

              <p className="text-xs opacity-70">
                Your intelligent student companion
              </p>
            </div>

          </div>

          <Outlet />

        </div>

      </main>

    </div>
  );
}
