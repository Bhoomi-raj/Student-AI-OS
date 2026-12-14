import { useEffect, useRef } from "react";
import { Search } from "lucide-react";

function SearchBar() {
  const inputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }

      if (event.key === "Escape") {
        inputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="flex items-center gap-3 bg-background border border-border rounded-lg px-3 py-2 w-80 focus-within:border-primary transition-colors">

      <Search size={17} className="text-text-secondary" />

      <input
        ref={inputRef}
        type="text"
        aria-label="Global search"
        placeholder="Search subjects, notes, tasks..."
        className="w-full min-w-0 bg-transparent outline-none text-sm text-text-primary placeholder:text-text-secondary"
      />

      <kbd className="shrink-0 text-[10px] bg-slate-200 text-text-secondary px-1.5 py-1 rounded">
        Ctrl K
      </kbd>

    </div>
  );
}

export default SearchBar;