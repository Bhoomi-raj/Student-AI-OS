import { useMemo, useState } from "react";

import {
  GraduationCap,
  CalendarCheck,
  ClipboardList,
  Calculator,
  ShieldAlert,
  Lightbulb,
  BookOpen,
  RefreshCw,
} from "lucide-react";

import useAI from "../../hooks/useAI";

import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import AttendanceAdvisor from "./AttendanceAdvisor";
import ExamAdvisor from "./ExamAdvisor";
import CGPAAdvisor from "./CGPAAdvisor";
import AcademicRiskCard from "./AcademicRiskCard";

import {
  getAcademicIntelligence,
} from "../../services/academicAIService";

const tabs = [
  {
    id: "attendance",
    label: "Attendance",
    icon: CalendarCheck,
  },
  {
    id: "subjects",
    label: "Subjects",
    icon: BookOpen,
  },
  {
    id: "exams",
    label: "Exams",
    icon: ClipboardList,
  },
  {
    id: "cgpa",
    label: "CGPA",
    icon: Calculator,
  },
  {
    id: "risks",
    label: "Risks",
    icon: ShieldAlert,
  },
  {
    id: "recommendations",
    label: "Recommendations",
    icon: Lightbulb,
  },
];

export default function AcademicIntelligence() {
  const {
    studentContext,
    contextSettings,
    contextLoading,
    contextError,
    refreshStudentContext,
    generating,
  } = useAI();

  const [activeTab, setActiveTab] =
    useState("attendance");

  const academic =
    contextSettings?.enabled &&
    contextSettings?.academic
      ? studentContext?.academic
      : null;

  const intelligence = useMemo(
    () => getAcademicIntelligence(academic),
    [academic]
  );

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-gradient-to-r from-slate-900 to-blue-700 p-5 text-white">
        <GraduationCap size={28} />

        <h3 className="mt-3 text-lg font-bold">
          Academic Intelligence
        </h3>

        <p className="mt-1 text-sm text-blue-100">
          Understand your academic performance
          and improve your study strategy.
        </p>
      </div>

      <Button
        variant="outline"
        icon={RefreshCw}
        disabled={
          contextLoading ||
          generating ||
          !contextSettings?.enabled ||
          !contextSettings?.academic
        }
        onClick={refreshStudentContext}
      >
        Refresh Academic Data
      </Button>

      {contextError && (
        <p className="text-sm text-danger">
          {contextError}
        </p>
      )}

      {contextLoading ? (
        <p className="text-sm text-text-secondary">
          Analyzing academic records...
        </p>
      ) : !intelligence ? (
        <div className="rounded-xl border border-border p-5 text-center">
          <p className="font-semibold">
            Academic context unavailable
          </p>

          <p className="mt-2 text-sm text-text-secondary">
            Enable Academic Data from Student Context
            and refresh the records.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setActiveTab(tab.id)
                  }
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                    activeTab === tab.id
                      ? "bg-primary text-white"
                      : "bg-background text-text-secondary hover:bg-primary-light"
                  }`}
                >
                  <Icon size={15} />

                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "attendance" && (
            <AttendanceAdvisor
              subjects={intelligence.attendance}
              target={academic.attendanceTarget}
            />
          )}

          {activeTab === "subjects" && (
            <section className="space-y-3">
              <h3 className="font-semibold">
                Subject Performance
              </h3>

              {!intelligence.subjects.length && (
                <p className="text-sm text-text-muted">
                  No marks recorded.
                </p>
              )}

              {intelligence.subjects.map(
                (subject) => (
                  <div
                    key={subject.subject}
                    className="space-y-3 rounded-xl border border-border p-4"
                  >
                    <div className="flex justify-between text-sm">
                      <span>{subject.subject}</span>

                      <span className="font-semibold">
                        {subject.percentage}%
                      </span>
                    </div>

                    <ProgressBar
                      value={subject.percentage}
                      variant={
                        subject.risk === "high"
                          ? "danger"
                          : subject.risk === "medium"
                            ? "warning"
                            : "success"
                      }
                    />
                  </div>
                )
              )}
            </section>
          )}

          {activeTab === "exams" && (
            <ExamAdvisor
              exams={intelligence.exams}
            />
          )}

          {activeTab === "cgpa" && (
            <CGPAAdvisor
              currentCGPA={academic.cgpa}
            />
          )}

          {activeTab === "risks" && (
            <AcademicRiskCard
              risks={intelligence.risks}
            />
          )}

          {activeTab === "recommendations" && (
            <section className="space-y-3">
              <h3 className="font-semibold">
                Personalized Recommendations
              </h3>

              {intelligence.recommendations.map(
                (recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl border border-border p-4"
                  >
                    <Lightbulb
                      size={20}
                      className="shrink-0 text-primary"
                    />

                    <p className="text-sm text-text-secondary">
                      {recommendation}
                    </p>
                  </div>
                )
              )}
            </section>
          )}
        </>
      )}

      <p className="text-xs text-text-muted">
        Recommendations are calculated from available
        student records using rule-based analysis.
      </p>
    </div>
  );
}