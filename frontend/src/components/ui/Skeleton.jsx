function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-slate-200
        rounded-lg motion-reduce:animate-none
        ${className}`}
    />
  );
}

export default Skeleton;