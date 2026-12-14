
import { Sparkles } from "lucide-react";

function TypingIndicator() {
  return (
    <div
      className="flex items-start gap-3"
      role="status"
      aria-label="AI is preparing a response"
    >

      <div className="w-9 h-9 rounded-xl bg-primary-light text-primary flex items-center justify-center">

        <Sparkles size={18} />

      </div>

      <div className="bg-background border border-border rounded-2xl rounded-tl-sm px-5 py-4">

        <div className="flex items-center gap-1.5">

          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="w-2 h-2 bg-primary rounded-full motion-safe:animate-bounce"
              style={{
                animationDelay: `${index * 150}ms`,
              }}
            />
          ))}

        </div>

      </div>

    </div>
  );
}

export default TypingIndicator;
