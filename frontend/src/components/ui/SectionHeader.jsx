import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

function SectionHeader({
  title,
  subtitle,
  icon: Icon,
  actionLabel,
  actionPath,
}) {
  return (
    <div className="flex items-start justify-between gap-3 mb-5">

      <div>
        <div className="flex items-center gap-2">

          {Icon && (
            <Icon
              size={20}
              className="text-primary"
            />
          )}

          <h2 className="text-lg font-semibold text-text-primary">
            {title}
          </h2>

        </div>

        {subtitle && (
          <p className="text-xs text-text-secondary mt-1.5">
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel && actionPath && (
        <Link
          to={actionPath}
          className="flex items-center gap-1 shrink-0
          text-xs font-medium text-primary
          hover:text-primary-hover transition-colors"
        >
          {actionLabel}
          <ChevronRight size={14} />
        </Link>
      )}

    </div>
  );
}

export default SectionHeader;