
import { BookOpen } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

import SubjectCard from "./SubjectCard";

function SubjectOverview({
  subjects = [],
  attendanceTarget,
}) {
  return (
    <Card>

      <SectionHeader
        title="My Subjects"
        subtitle={`${subjects.length} enrolled subjects`}
        icon={BookOpen}
        actionLabel="View all subjects"
        actionPath="/academics/subjects"
      />

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects available"
          description="Subjects for this semester will appear here."
        />
      ) : (
        <div className="grid grid-cols-1
          sm:grid-cols-2 xl:grid-cols-3 gap-4">

          {subjects.slice(0, 6).map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              attendanceTarget={attendanceTarget}
            />
          ))}

        </div>
      )}

    </Card>
  );
}

export default SubjectOverview;
