
import { useState } from "react";

import {
  History,
  Pencil,
  Trash2,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import SectionHeader from "../ui/SectionHeader";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

function AttendanceHistory({
  records = [],
  subjects = [],
  onEdit,
  onDelete,
  saving = false,
}) {
  const [subjectFilter, setSubjectFilter] =
    useState("all");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [dateFilter, setDateFilter] =
    useState("");

  const filteredRecords = records
    .filter((record) => {
      return (
        (
          subjectFilter === "all" ||
          record.subjectId === Number(subjectFilter)
        ) &&
        (
          statusFilter === "all" ||
          record.status === statusFilter
        ) &&
        (
          !dateFilter ||
          record.date === dateFilter
        )
      );
    })
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        b.session - a.session
    );

  function clearFilters() {
    setSubjectFilter("all");
    setStatusFilter("all");
    setDateFilter("");
  }

  return (
    <Card>

      <SectionHeader
        title="Attendance History"
        subtitle={`${records.length} recorded classes`}
        icon={History}
      />

      <p className="text-xs text-text-secondary mb-4">
        Only individually recorded classes appear
        in this history. Historical totals are
        included in the attendance statistics.
      </p>

      <div className="flex flex-wrap gap-3 mb-5">

        <select
          aria-label="Filter by subject"
          value={subjectFilter}
          onChange={(event) =>
            setSubjectFilter(event.target.value)
          }
          className="border border-border bg-surface
            rounded-lg p-2.5 text-sm"
        >

          <option value="all">All Subjects</option>

          {subjects.map((subject) => (
            <option
              key={subject.id}
              value={subject.id}
            >
              {subject.name}
            </option>
          ))}

        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="border border-border bg-surface
            rounded-lg p-2.5 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
        </select>

        <input
          aria-label="Filter by date"
          type="date"
          value={dateFilter}
          onChange={(event) =>
            setDateFilter(event.target.value)
          }
          className="border border-border
            rounded-lg p-2.5 text-sm"
        />

        <button
          type="button"
          onClick={clearFilters}
          className="text-sm text-primary font-medium"
        >
          Clear Filters
        </button>

      </div>

      {filteredRecords.length === 0 ? (
        <EmptyState
          icon={History}
          title={
            records.length === 0
              ? "No attendance history yet"
              : "No matching records"
          }
          description={
            records.length === 0
              ? "Mark attendance to create your first record."
              : "Try changing the selected filters."
          }
        />
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full text-left
            text-sm whitespace-nowrap">

            <thead className="bg-background">

              <tr>

                {[
                  "Date",
                  "Subject",
                  "Session",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-4 py-3
                      font-medium text-text-secondary"
                  >
                    {heading}
                  </th>
                ))}

              </tr>

            </thead>

            <tbody>

              {filteredRecords.map((record) => {
                const subject = subjects.find(
                  (item) =>
                    item.id === record.subjectId
                );

                return (
                  <tr
                    key={record.id}
                    className="border-b border-border
                      last:border-b-0"
                  >

                    <td className="px-4 py-4">
                      {formatAttendanceDate(record.date)}
                    </td>

                    <td className="px-4 py-4">
                      {subject?.name || "Unknown Subject"}
                    </td>

                    <td className="px-4 py-4">
                      {record.session}
                    </td>

                    <td className="px-4 py-4">

                      <Badge
                        variant={
                          record.status === "present"
                            ? "success"
                            : "danger"
                        }
                      >
                        {record.status === "present"
                          ? "Present"
                          : "Absent"}
                      </Badge>

                    </td>

                    <td className="px-4 py-4">

                      <div className="flex gap-2">

                        <button
                          type="button"
                          aria-label="Edit attendance"
                          disabled={saving}
                          onClick={() => onEdit(record)}
                          className="p-2 rounded-lg
                            text-primary hover:bg-primary-light"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          aria-label="Delete attendance"
                          disabled={saving}
                          onClick={() => onDelete(record)}
                          className="p-2 rounded-lg
                            text-danger hover:bg-danger-light"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>
      )}

    </Card>
  );
}

export default AttendanceHistory;
