
import {
  CalendarClock,
  ClipboardList,
  FileCheck,
} from "lucide-react";

import { Link } from "react-router-dom";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

import {
  getSubjectById,
} from "../../utils/academicUtils";

function AcademicDeadlines({
  exams = [],
  assignments = [],
  subjects = [],
}) {
  const pendingExams = exams
    .filter((exam) => exam.status === "upcoming")
    .map((exam) => ({
      id: `exam-${exam.id}`,
      title: exam.type,
      subject:
        getSubjectById(subjects, exam.subjectId)?.name ||
        "Unknown subject",
      type: "Exam",
      icon: ClipboardList,
      variant: "warning",
      path: "/academics/exams",
    }));

  const pendingAssignments = assignments.filter(
  (item) =>
    item.status === "pending" ||
    item.status === "in_progress"
)
    .map((assignment) => ({
      id: `assignment-${assignment.id}`,
      title: assignment.title,
      subject:
        getSubjectById(subjects, assignment.subjectId)?.name ||
        "Unknown subject",
      type: "Assignment",
      icon: FileCheck,
      variant: "primary",
      path: "/academics/assignments",
    }));

  const items = [
    ...pendingExams,
    ...pendingAssignments,
  ];

  return (
    <Card className="h-full">

      <SectionHeader
        title="Upcoming Academic Work"
        subtitle={`${items.length} pending academic items`}
        icon={CalendarClock}
      />

      {items.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="You're all caught up"
          description="No pending exams or assignments."
        />
      ) : (
        <div className="space-y-3">

          {items.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.id}
                to={item.path}
                className="flex items-center gap-3
                  border border-border rounded-xl
                  p-3 hover:bg-background transition-colors"
              >

                <div className="w-10 h-10 rounded-lg
                  bg-primary-light flex items-center
                  justify-center shrink-0">

                  <Icon
                    size={18}
                    className="text-primary"
                  />

                </div>

                <div className="flex-1 min-w-0">

                  <h3 className="text-sm font-medium">
                    {item.title}
                  </h3>

                  <p className="text-xs text-text-secondary mt-1">
                    {item.subject}
                  </p>

                </div>

                <Badge variant={item.variant}>
                  {item.type}
                </Badge>

              </Link>
            );
          })}

        </div>
      )}

    </Card>
  );
}

export default AcademicDeadlines;
