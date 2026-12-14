import {
  Routes,
  Route,
} from "react-router-dom";

// LAYOUTS

import DashboardLayout from "../layouts/DashboardLayout";
import AcademicLayout from "../layouts/AcademicLayout";
import ProductivityLayout from "../layouts/ProductivityLayout";
import CareerLayout from "../layouts/CareerLayout";
import AuthLayout from "../layouts/AuthLayout";

import ProtectedRoute from "./ProtectedRoute";

// AUTHENTICATION

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// DASHBOARD

import Dashboard from "../pages/dashboard/Dashboard";

// ACADEMICS

import AcademicOverview from "../pages/academic/AcademicOverview";
import Subjects from "../pages/academic/Subjects";
import Attendance from "../pages/academic/Attendance";
import Timetable from "../pages/academic/Timetable";
import Exams from "../pages/academic/Exams";
import Marks from "../pages/academic/Marks";
import Assignments from "../pages/academic/Assignments";
import StudyMaterials from "../pages/academic/StudyMaterials";
import Semesters from "../pages/academic/Semesters";
import AcademicAnalytics from "../pages/academic/AcademicAnalytics";

// PRODUCTIVITY

import ProductivityOverview from "../pages/productivity/ProductivityOverview";
import Tasks from "../pages/productivity/Tasks";
import FocusTimer from "../pages/productivity/FocusTimer";
import StudySessions from "../pages/productivity/StudySessions";
import Goals from "../pages/productivity/Goals";
import Reminders from "../pages/productivity/Reminders";
import StudyPlanner from "../pages/productivity/StudyPlanner";
import ProductivityAnalytics from "../pages/productivity/ProductivityAnalytics";

// CAREER

import CareerOverview from "../pages/career/CareerOverview";
import Skills from "../pages/career/Skills";
import DSATracker from "../pages/career/DSATracker";
import Projects from "../pages/career/Projects";
import Applications from "../pages/career/Applications";
import Resume from "../pages/career/Resume";
import Interviews from "../pages/career/Interviews";
import CareerRoadmap from "../pages/career/CareerRoadmap";
import CareerAnalytics from "../pages/career/CareerAnalytics";

// OTHER PAGES

import AIAssistant from "../pages/ai/AIAssistant";
import Profile from "../pages/profile/Profile";
import Settings from "../pages/settings/Settings";

export default function AppRoutes() {
  return (
    <Routes>

      {/* PUBLIC AUTHENTICATION ROUTES */}

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />

        <Route
          path="/register"
          element={<Register />}
        />
      </Route>

      {/* PROTECTED APPLICATION ROUTES */}

      <Route element={<ProtectedRoute />}>

        <Route path="/" element={<DashboardLayout />}>

          <Route index element={<Dashboard />} />

          {/* ACADEMICS */}

          <Route
            path="academics"
            element={<AcademicLayout />}
          >
            <Route index element={<AcademicOverview />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="timetable" element={<Timetable />} />
            <Route path="exams" element={<Exams />} />
            <Route path="marks" element={<Marks />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="materials" element={<StudyMaterials />} />
            <Route path="semesters" element={<Semesters />} />
            <Route path="analytics" element={<AcademicAnalytics />} />
          </Route>

          {/* PRODUCTIVITY */}

          <Route
            path="productivity"
            element={<ProductivityLayout />}
          >
            <Route index element={<ProductivityOverview />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="focus" element={<FocusTimer />} />
            <Route path="sessions" element={<StudySessions />} />
            <Route path="goals" element={<Goals />} />
            <Route path="reminders" element={<Reminders />} />
            <Route path="planner" element={<StudyPlanner />} />
            <Route path="analytics" element={<ProductivityAnalytics />} />
          </Route>

          {/* CAREER */}

          <Route
            path="career"
            element={<CareerLayout />}
          >
            <Route index element={<CareerOverview />} />
            <Route path="skills" element={<Skills />} />
            <Route path="dsa" element={<DSATracker />} />
            <Route path="projects" element={<Projects />} />
            <Route path="applications" element={<Applications />} />
            <Route path="resume" element={<Resume />} />
            <Route path="interviews" element={<Interviews />} />
            <Route path="roadmap" element={<CareerRoadmap />} />
            <Route path="analytics" element={<CareerAnalytics />} />
          </Route>

          {/* AI AND ACCOUNT */}

          <Route path="ai" element={<AIAssistant />} />

          <Route path="profile" element={<Profile />} />

          <Route path="settings" element={<Settings />} />

          {/* FALLBACK */}

          <Route
            path="*"
            element={
              <div className="rounded-xl border border-border bg-surface p-10 text-center">
                <h1 className="text-3xl font-bold">
                  404
                </h1>

                <p className="mt-2 text-text-secondary">
                  Page not found.
                </p>
              </div>
            }
          />

        </Route>

      </Route>

    </Routes>
  );
}