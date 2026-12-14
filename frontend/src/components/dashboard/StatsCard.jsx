
import Card from "../ui/Card";

const variants = {
  primary: "bg-primary-light text-primary",
  success: "bg-success-light text-emerald-800",
  warning: "bg-warning-light text-amber-800",
  danger: "bg-danger-light text-red-800",
};

const descriptionColors = {
  primary: "text-primary",
  success: "text-emerald-700",
  warning: "text-amber-700",
  danger: "text-danger",
  neutral: "text-text-secondary",
};

function StatsCard({
  title,
  value,
  suffix,
  description,
  icon: Icon,
  variant = "primary",
  descriptionVariant = "neutral",
}) {
  return (
    <Card className="transition-shadow duration-200 hover:shadow-md">

      <div className="flex items-center justify-between">

        <div
          className={`w-11 h-11 rounded-xl
            flex items-center justify-center
            ${variants[variant]}`}
        >
          <Icon size={22} strokeWidth={1.8} />
        </div>

      </div>

      <p className="text-sm font-medium text-text-secondary mt-4">
        {title}
      </p>

      <div className="flex items-baseline gap-1 mt-1">

        <h2 className="text-3xl font-bold text-text-primary">
          {value}
        </h2>

        {suffix && (
          <span className="text-sm text-text-secondary">
            {suffix}
          </span>
        )}

      </div>

      <p
        className={`text-xs font-medium mt-3
          ${descriptionColors[descriptionVariant]}`}
      >
        {description}
      </p>

    </Card>
  );
}

export default StatsCard;
