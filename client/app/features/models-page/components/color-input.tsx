"use client";

interface ColorInputProps {
  value: string;
  onChange: (color: string) => void;
}

export default function ColorInput({ value, onChange }: ColorInputProps) {
  return (
    <div className="space-y-4">
      <label
        htmlFor="target-color"
        className="text-sm font-medium text-neutral-300 block"
      >
        Choose a color
      </label>

      <div className="flex items-center gap-4 p-3 border rounded-lg group focus-within:ring-2 hover:border-neutral-400 transition-colors cursor-pointer relative overflow-hidden">
        <input
          id="target-color"
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer size-full"
        />

        <div className="flex items-center gap-3 w-full">
          <div
            className="size-10 rounded-md border border-neutral-600"
            style={{ backgroundColor: value }}
          />

          <div className="flex-1">
            <p className="text-sm font-mono font-medium uppercase">{value}</p>
            <p className="text-sm text-neutral-400">Change color</p>
          </div>

          <svg
            className="w-4 h-4 text-neutral-400 group-hover:text-neutral-600 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
