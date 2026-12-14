
import {
  Zap,
  BookPlus,
  CalendarCheck,
  ClipboardPlus,
  Upload,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import QuickActionCard from "../dashboard/QuickActionCard";

const actions = [
  {
    title: "Add Subject",
    description: "Manage your subjects",
    icon: BookPlus,
    variant: "primary",
    path: "/academics/subjects?action=add-subject",
  },
  {
    title: "Mark Attendance",
    description: "Record your classes",
    icon: CalendarCheck,
    variant: "success",
    path: "/academics/attendance?action=mark-attendance",
  },
  {
    title: "Add Exam",
    description: "Schedule an examination",
    icon: ClipboardPlus,
    variant: "warning",
    path: "/academics/exams?action=add-exam",
  },
  {
    title: "Upload Notes",
    description: "Save study materials",
    icon: Upload,
    variant: "violet",
    path: "/academics/materials?action=upload-notes",
  },
];

function AcademicQuickActions() {
  return (
    <Card>

      <SectionHeader
        title="Academic Quick Actions"
        subtitle="Manage academic activities quickly"
        icon={Zap}
      />

      <div className="grid grid-cols-1
        min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

        {actions.map((action) => (
          <QuickActionCard
            key={action.title}
            {...action}
          />
        ))}

      </div>

    </Card>
  );
}

export default AcademicQuickActions;
