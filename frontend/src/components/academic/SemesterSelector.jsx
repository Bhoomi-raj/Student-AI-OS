
import { Layers, ChevronDown } from "lucide-react";
import useAcademic from "../../hooks/useAcademic";

function SemesterSelector() {
  const {
    semesters,
    selectedSemesterId,
    selectSemester,
  } = useAcademic();

  return (
    <div className="relative inline-flex items-center">

      <Layers
        size={17}
        className="absolute left-3 text-primary pointer-events-none"
      />

      <select
        aria-label="Select semester"
        value={selectedSemesterId ?? ""}
        disabled={semesters.length === 0}
        onChange={(event) =>
          selectSemester(Number(event.target.value))
        }
        className="appearance-none bg-surface
          border border-border rounded-lg
          pl-10 pr-9 py-2.5 text-sm font-medium
          text-text-primary cursor-pointer
          focus:outline-none focus:ring-2
          focus:ring-primary/30"
      >

        {semesters.length === 0 && (
          <option value="">No semesters</option>
        )}

        {semesters.map((semester) => (
          <option
            key={semester.id}
            value={semester.id}
          >
            Semester {semester.number}
            {semester.status === "active"
              ? " (Current)"
              : ""}
          </option>
        ))}

      </select>

      <ChevronDown
        size={16}
        className="absolute right-3
          text-text-secondary pointer-events-none"
      />

    </div>
  );
}

export default SemesterSelector;
