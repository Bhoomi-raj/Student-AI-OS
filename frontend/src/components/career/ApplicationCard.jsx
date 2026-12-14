
import {
  MapPin,
  CalendarDays,
  ExternalLink,
  Pencil,
  Trash2,
  Bell,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Select from "../ui/Select";

import {
  applicationStatuses,
  applicationStatusVariants,
  applicationTypes,
  workModes,
} from "../../constants/applicationOptions";

import {
  getApplicationStatusLabel,
  getDaysRemaining,
  isApplicationClosed,
} from "../../utils/applicationUtils";

function ApplicationCard({
  application,
  onEdit,
  onDelete,
  onStatusChange,
  saving = false,
}) {
  const days = getDaysRemaining(application.deadline);

  const followUpDue =
    !isApplicationClosed(application) &&
    application.followUpDate &&
    getDaysRemaining(application.followUpDate) <= 0;

  return (
    <Card className="space-y-4">

      <div className="flex items-start gap-3">

        <div className="w-12 h-12 rounded-xl bg-primary-light text-primary flex items-center justify-center text-xl font-bold shrink-0">
          {application.company?.[0]?.toUpperCase() || "?"}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold break-words">
            {application.company}
          </h3>

          <p className="text-sm text-text-secondary break-words">
            {application.role}
          </p>
        </div>

        <button
          type="button"
          aria-label="Edit application"
          disabled={saving}
          onClick={() => onEdit(application)}
          className="text-text-secondary hover:text-primary"
        >
          <Pencil size={16} />
        </button>

        <button
          type="button"
          aria-label="Delete application"
          disabled={saving}
          onClick={() => onDelete(application)}
          className="text-text-secondary hover:text-danger"
        >
          <Trash2 size={16} />
        </button>

      </div>

      <div className="flex flex-wrap gap-2">

        <Badge
          variant={
            applicationStatusVariants[application.status]
          }
        >
          {getApplicationStatusLabel(application.status)}
        </Badge>

        <Badge variant="neutral">
          {applicationTypes.find(
            (item) => item.value === application.type
          )?.label || application.type}
        </Badge>

        <Badge variant="neutral">
          {workModes.find(
            (item) => item.value === application.workMode
          )?.label || application.workMode}
        </Badge>

      </div>

      <div className="space-y-2 text-sm text-text-secondary">

        {application.location && (
          <p className="flex items-center gap-2">
            <MapPin size={15} />
            {application.location}
          </p>
        )}

        {application.compensation && (
          <p className="font-medium text-success">
            {application.compensation}
          </p>
        )}

        {application.appliedDate && (
          <p className="flex items-center gap-2">
            <CalendarDays size={15} />
            Applied: {application.appliedDate}
          </p>
        )}

        {application.deadline &&
          application.status === "saved" && (
          <p className={
            days <= 3
              ? "text-danger"
              : "text-text-secondary"
          }>
            Deadline: {application.deadline}
            {" · "}
            {days < 0
              ? "Expired"
              : days === 0
              ? "Today"
              : `${days} days left`}
          </p>
        )}

        {application.interviewDate && (
          <p className="text-primary">
            Interview: {application.interviewDate}
          </p>
        )}

        {followUpDue && (
          <p className="flex items-center gap-2 text-warning">
            <Bell size={15} />
            Follow-up due
          </p>
        )}

      </div>

      <div className="border-t border-border pt-4 space-y-3">

        <Select
          label="Update Status"
          options={applicationStatuses}
          value={application.status}
          disabled={saving}
          onChange={(event) =>
            onStatusChange(
              application.id,
              event.target.value
            )
          }
        />

        {application.applicationUrl && (
          <a
            href={application.applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary"
          >
            <ExternalLink size={15} />
            View Opportunity
          </a>
        )}

      </div>

    </Card>
  );
}

export default ApplicationCard;
