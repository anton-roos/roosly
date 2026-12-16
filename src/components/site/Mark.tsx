interface MarkProps {
  className?: string;
  /** Class for each petal, so a parent can animate them separately. */
  petalClassName?: string;
}

const leftPetals = [
  "M67 55Q100 60 129 75Q91 128 91 215Q60 201 28 197Q25 118 67 55Z",
  "M32 216Q64 219 91 236Q101 308 156 360Q48 319 32 216Z",
  "M140 88Q167 97 188 128Q148 178 148 248Q149 298 170 344Q104 284 104 195Q105 134 140 88Z",
];

const centrePetals = [
  "M198 36Q224 50 244 73Q220 90 198 112Q175 90 152 73Q172 50 198 36Z",
  "M198 143Q228 190 228 248Q228 312 198 364Q168 312 168 248Q168 190 198 143Z",
];

/** The Roosly rose as a vector. Takes its colour from the surrounding text. */
export default function Mark({ className, petalClassName }: MarkProps) {
  return (
    <svg className={className} viewBox="26 34 344 332" fill="currentColor" aria-hidden="true">
      {leftPetals.map((d) => (
        <path key={d} d={d} className={petalClassName} />
      ))}
      <g transform="matrix(-1 0 0 1 396 0)">
        {leftPetals.map((d) => (
          <path key={d} d={d} className={petalClassName} />
        ))}
      </g>
      {centrePetals.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
