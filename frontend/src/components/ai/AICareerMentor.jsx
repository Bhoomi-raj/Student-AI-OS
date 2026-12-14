
import { useMemo, useState } from "react";

import {
  BriefcaseBusiness,
  Target,
  Code2,
  Lightbulb,
  RefreshCw,
} from "lucide-react";

import useAI from "../../hooks/useAI";

import Button from "../ui/Button";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";

import {
  getCareerIntelligence,
} from "../../services/aiCareerService";

const tabs = [
  "Overview",
  "Skills",
  "DSA",
  "Projects",
  "Applications",
  "Action Plan",
];

export default function AICareerMentor() {
  const {
    studentContext,
    contextSettings,
    contextLoading,
    contextError,
    refreshStudentContext,
    generating,
  } = useAI();

  const [activeTab, setActiveTab] =
    useState("Overview");

  const career =
    contextSettings?.enabled &&
    contextSettings?.career
      ? studentContext?.career
      : null;

  const analysis = useMemo(
    () => getCareerIntelligence(career),
    [career]
  );

  return (
    <div className="space-y-5">

      {/* HEADER */}

      <div className="rounded-xl bg-gradient-to-r from-slate-900 to-blue-700 p-5 text-white">
        <BriefcaseBusiness size={28} />

        <h3 className="mt-3 text-lg font-bold">
          AI Career Mentor
        </h3>

        <p className="mt-1 text-sm text-blue-100">
          Analyze your skills, DSA, projects and
          career preparation.
        </p>
      </div>

      <Button
        variant="outline"
        icon={RefreshCw}
        onClick={refreshStudentContext}
        disabled={
          contextLoading ||
          generating ||
          !contextSettings?.enabled ||
          !contextSettings?.career
        }
      >
        Refresh Career Data
      </Button>

      {contextError && (
        <p className="text-sm text-danger">
          {contextError}
        </p>
      )}

      {contextLoading ? (
        <p className="text-sm text-text-secondary">
          Analyzing career records...
        </p>
      ) : !analysis ? (
        <div className="rounded-xl border border-border p-5 text-center">
          <p className="font-semibold">
            Career context unavailable
          </p>

          <p className="mt-2 text-sm text-text-secondary">
            Enable Career Data from Student Context
            and refresh the records.
          </p>
        </div>
      ) : (
        <>

          {/* TABS */}

          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  activeTab === tab
                    ? "bg-primary text-white"
                    : "bg-background text-text-secondary hover:bg-primary-light"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* OVERVIEW */}

          {activeTab === "Overview" && (
            <section className="space-y-4">

              <div className="rounded-xl border border-border p-4">
                <p className="text-sm text-text-secondary">
                  Target Role
                </p>

                <h3 className="mt-1 font-semibold">
                  {analysis.targetRole}
                </h3>

                <p className="mt-4 text-sm text-text-secondary">
                  Career Preparation Score
                </p>

                <p className="my-2 text-4xl font-bold text-primary">
                  {analysis.readiness === null
                    ? "N/A"
                    : `${analysis.readiness}%`}
                </p>

                {analysis.readiness !== null && (
                  <ProgressBar
                    value={analysis.readiness}
                  />
                )}

                <p className="mt-2 text-xs text-text-muted">
                  Assessment coverage: {analysis.coverage}%
                </p>
              </div>

              {analysis.factors.map((factor) => (
                <div
                  key={factor.label}
                  className="space-y-2 rounded-lg border border-border p-3"
                >
                  <div className="flex justify-between text-sm">
                    <span>{factor.label}</span>

                    <span className="font-semibold">
                      {factor.score === null
                        ? "No data"
                        : `${factor.score}%`}
                    </span>
                  </div>

                  {factor.score !== null && (
                    <ProgressBar
                      value={factor.score}
                    />
                  )}
                </div>
              ))}
            </section>
          )}

          {/* SKILL GAPS */}

          {activeTab === "Skills" && (
            <section className="space-y-3">
              <h3 className="font-semibold">
                Skill Gap Analysis
              </h3>

              {!analysis.skillGaps.length && (
                <p className="text-sm text-text-muted">
                  No skill gaps identified.
                </p>
              )}

              {analysis.skillGaps.map((skill, index) => (
                <div
                  key={`${skill.name}-${index}`}
                  className="space-y-3 rounded-xl border border-border p-4"
                >
                  <div className="flex justify-between gap-2">
                    <p className="text-sm font-semibold">
                      {skill.name}
                    </p>

                    <Badge
                      variant={
                        skill.gap >= 25
                          ? "danger"
                          : "warning"
                      }
                    >
                      Gap: {skill.gap}%
                    </Badge>
                  </div>

                  <div className="flex justify-between text-xs text-text-secondary">
                    <span>
                      Current: {skill.current}%
                    </span>

                    <span>
                      Target: {skill.target}%
                    </span>
                  </div>

                  <ProgressBar
                    value={skill.current}
                  />
                </div>
              ))}
            </section>
          )}

          {/* DSA */}

          {activeTab === "DSA" && (
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <Code2 size={20} />
                DSA Preparation
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {[
                  ["Solved", analysis.dsaSolved],
                  ["Target", analysis.dsaTarget],
                  ["Remaining", analysis.remainingDSA],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-background p-3"
                  >
                    <p className="text-xs text-text-secondary">
                      {label}
                    </p>

                    <p className="mt-1 text-xl font-bold text-primary">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <h4 className="text-sm font-semibold">
                Topics Requiring Attention
              </h4>

              {!analysis.weakTopics.length && (
                <p className="text-sm text-text-muted">
                  No weak topics recorded.
                </p>
              )}

              {analysis.weakTopics.map((topic, index) => (
                <div
                  key={`${topic.name}-${index}`}
                  className="space-y-2 rounded-lg border border-border p-3"
                >
                  <p className="text-sm font-medium">
                    {topic.name}
                  </p>

                  {topic.progress != null && (
                    <ProgressBar
                      value={topic.progress}
                      variant="warning"
                    />
                  )}
                </div>
              ))}
            </section>
          )}

          {/* PROJECTS */}

          {activeTab === "Projects" && (
            <section className="space-y-3">
              <h3 className="font-semibold">
                Project Portfolio
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-primary-light p-4">
                  <p className="text-xs text-text-secondary">
                    Total Projects
                  </p>

                  <p className="text-2xl font-bold text-primary">
                    {analysis.totalProjects}
                  </p>
                </div>

                <div className="rounded-xl bg-success-light p-4">
                  <p className="text-xs text-text-secondary">
                    Completed
                  </p>

                  <p className="text-2xl font-bold text-success">
                    {analysis.completedProjects}
                  </p>
                </div>
              </div>

              {analysis.ongoingProjects.map(
                (project, index) => (
                  <div
                    key={`${project.title}-${index}`}
                    className="space-y-3 rounded-xl border border-border p-4"
                  >
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="font-semibold">
                        {project.title}
                      </span>

                      <span>
                        {project.progress ?? 0}%
                      </span>
                    </div>

                    <ProgressBar
                      value={project.progress ?? 0}
                    />

                    <p className="text-xs text-text-secondary">
                      Complete implementation,
                      testing and documentation.
                    </p>
                  </div>
                )
              )}
            </section>
          )}

          {/* APPLICATIONS */}

          {activeTab === "Applications" && (
            <section className="space-y-4">
              <h3 className="font-semibold">
                Application Analysis
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-primary-light p-4">
                  <p className="text-xs text-text-secondary">
                    Total Applications
                  </p>

                  <p className="text-2xl font-bold text-primary">
                    {analysis.totalApplications}
                  </p>
                </div>

                <div className="rounded-xl bg-success-light p-4">
                  <p className="text-xs text-text-secondary">
                    Active Applications
                  </p>

                  <p className="text-2xl font-bold text-success">
                    {analysis.activeApplications}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border p-4">
                <p className="text-sm font-semibold">
                  Target Opportunity
                </p>

                <p className="mt-2 text-sm text-text-secondary">
                  {analysis.targetOpportunity}
                </p>
              </div>

              <p className="text-sm text-text-secondary">
                Maintain consistent applications,
                tailor your resume and prepare
                for upcoming assessments.
              </p>
            </section>
          )}

          {/* ACTION PLAN */}

          {activeTab === "Action Plan" && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 font-semibold">
                <Target
                  size={20}
                  className="text-primary"
                />

                Personalized Career Action Plan
              </h3>

              {analysis.recommendations.map(
                (item, index) => (
                  <div
                    key={`${item.title}-${index}`}
                    className="flex items-start gap-3 rounded-xl border border-border p-4"
                  >
                    <Lightbulb
                      size={20}
                      className="shrink-0 text-primary"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">
                          {item.title}
                        </p>

                        <Badge
                          variant={
                            item.priority === "high"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {item.priority}
                        </Badge>
                      </div>

                      <p className="mt-1 text-xs text-text-muted">
                        {item.category}
                      </p>

                      <p className="mt-2 text-sm text-text-secondary">
                        {item.description}
                      </p>
                    </div>
                  </div>
                )
              )}
            </section>
          )}
        </>
      )}

      <p className="text-xs text-text-muted">
        Rule-based career analysis using recorded
        student data. Preparation scores are not
        predictions of hiring success.
      </p>
    </div>
  );
}
