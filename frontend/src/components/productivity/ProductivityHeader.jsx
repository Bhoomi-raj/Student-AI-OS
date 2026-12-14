import { ListTodo } from "lucide-react";

function ProductivityHeader() {
  return (
    <div className="flex items-center gap-4">

      <div className="w-14 h-14 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
        <ListTodo size={28} />
      </div>

      <div>
        <h1 className="text-2xl font-bold">
          Productivity
        </h1>

        <p className="text-sm text-text-secondary mt-1">
          Plan your day, stay focused and achieve more.
        </p>
      </div>

    </div>
  );
}

export default ProductivityHeader;