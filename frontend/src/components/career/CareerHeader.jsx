import { BriefcaseBusiness } from "lucide-react";

function CareerHeader() {
  return (
    <div className="flex items-center gap-4">

      <div className="p-3 rounded-xl bg-primary-light text-primary">
        <BriefcaseBusiness size={26} />
      </div>

      <div>
        <h1 className="text-2xl font-bold">
          Career Development
        </h1>

        <p className="text-sm text-text-secondary mt-1">
          Build skills and prepare for your future.
        </p>
      </div>

    </div>
  );
}

export default CareerHeader;