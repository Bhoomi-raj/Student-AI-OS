
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const variants = {
  primary: "bg-primary-light text-primary",
  success: "bg-success-light text-success",
  warning: "bg-warning-light text-warning",
  violet: "bg-violet-100 text-violet-600",
};

function QuickActionCard({
  title,
  description,
  icon: Icon,
  variant = "primary",
  path,
}) {
  return (
    <Link
      to={path}
      className="group relative flex flex-col
        items-center text-center gap-3
        border border-border rounded-xl p-5
        bg-surface hover:bg-background
        hover:border-blue-300 hover:shadow-sm
        transition-all duration-200
        focus-visible:outline-2
        focus-visible:outline-primary"
    >

      <ArrowUpRight
        size={15}
        className="absolute top-3 right-3
          text-text-muted group-hover:text-primary
          transition-colors"
      />

      <div
        className={`w-12 h-12 rounded-xl
          flex items-center justify-center
          group-hover:scale-110 transition-transform
          ${variants[variant]}`}
      >
        <Icon size={23} strokeWidth={1.8} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-text-primary">
          {title}
        </h3>

        <p className="text-xs text-text-secondary mt-1.5">
          {description}
        </p>
      </div>

    </Link>
  );
}

export default QuickActionCard;
