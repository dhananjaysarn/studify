import { Star } from "lucide-react";
import { useState } from "react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  size?: number;
  showText?: boolean;
  className?: string;
}

export default function StarRating({
  value,
  onChange,
  readOnly = false,
  size = 18,
  showText = false,
  className = "",
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <div className="inline-flex items-center gap-1" role={readOnly ? "img" : "radiogroup"} aria-label={`Rating: ${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= displayValue;
          return (
            <button
              key={star}
              type="button"
              disabled={readOnly}
              onClick={() => onChange?.(star)}
              onMouseEnter={() => !readOnly && setHoverValue(star)}
              onMouseLeave={() => !readOnly && setHoverValue(null)}
              onFocus={() => !readOnly && setHoverValue(star)}
              onBlur={() => !readOnly && setHoverValue(null)}
              className={`transition-transform focus:outline-none ${
                readOnly
                  ? "cursor-default"
                  : "cursor-pointer hover:scale-110 focus-visible:scale-110 focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
              }`}
              aria-label={readOnly ? `${star} Star` : `Rate ${star} star${star > 1 ? "s" : ""}`}
            >
              <Star
                size={size}
                className={`transition-colors duration-150 ${
                  isFilled
                    ? "fill-[var(--color-warning)] text-[var(--color-warning)] drop-shadow-[0_1px_2px_rgba(251,191,36,0.3)]"
                    : "fill-transparent text-[var(--color-text-muted)]"
                }`}
              />
            </button>
          );
        })}
      </div>
      {showText && (
        <span className="text-xs font-semibold text-[var(--color-text)]">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
