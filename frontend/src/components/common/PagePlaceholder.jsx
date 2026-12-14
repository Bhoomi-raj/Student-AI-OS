function PagePlaceholder({ title, description, icon: Icon }) {
  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          {title}
        </h1>

        <p className="text-sm text-text-secondary mt-2">
          {description}
        </p>
      </div>

      <div className="min-h-80 bg-surface border border-border rounded-xl flex flex-col items-center justify-center gap-4">

        <div className="w-16 h-16 bg-primary-light rounded-2xl flex items-center justify-center">

          {Icon && (
            <Icon size={30} className="text-primary" />
          )}

        </div>

        <h2 className="text-lg font-semibold">
          {title}
        </h2>

        <p className="text-sm text-text-secondary">
          This module is under development.
        </p>

      </div>

    </div>
  );
}

export default PagePlaceholder;