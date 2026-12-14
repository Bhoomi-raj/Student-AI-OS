import { BookOpen } from "lucide-react";
import SemesterSelector from "./SemesterSelector";

function AcademicHeader() {
  return (
    <div className="flex flex-wrap items-center
      justify-between gap-4">

      <div className="flex items-center gap-4">

        <div className="w-12 h-12 rounded-xl
          bg-primary-light flex items-center
          justify-center shrink-0">

          <BookOpen
            size={25}
            className="text-primary"
          />

        </div>

        <div>
          <h1 className="text-2xl font-bold">
            Academics
          </h1>

          <p className="text-sm text-text-secondary mt-1">
            Manage your academic journey.
          </p>
        </div>

      </div>

      <SemesterSelector />

    </div>
  );
}

export default AcademicHeader;