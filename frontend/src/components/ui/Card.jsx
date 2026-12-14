function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`bg-surface border border-border rounded-xl p-5 shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;