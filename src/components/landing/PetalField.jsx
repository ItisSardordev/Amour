const PETALS = [
  { left: "6%", delay: "0s", duration: "17s", size: 10, drift: "40px", opacity: 0.5 },
  { left: "18%", delay: "4s", duration: "22s", size: 7, drift: "-30px", opacity: 0.35 },
  { left: "31%", delay: "9s", duration: "19s", size: 12, drift: "60px", opacity: 0.28 },
  { left: "46%", delay: "2s", duration: "25s", size: 8, drift: "-50px", opacity: 0.4 },
  { left: "58%", delay: "12s", duration: "21s", size: 14, drift: "25px", opacity: 0.22 },
  { left: "72%", delay: "6s", duration: "18s", size: 9, drift: "-40px", opacity: 0.45 },
  { left: "84%", delay: "14s", duration: "24s", size: 11, drift: "35px", opacity: 0.3 },
  { left: "93%", delay: "8s", duration: "20s", size: 7, drift: "-20px", opacity: 0.4 },
];

export function PetalField({ className = "" }) {
  return (
    <div className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {PETALS.map((petal, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size,
            opacity: petal.opacity,
            animation: `petalFall ${petal.duration} linear ${petal.delay} infinite`,
            ["--drift"]: petal.drift,
          }}
          className="absolute top-0 text-primary/60"
          fill="currentColor"
        >
          <path d="M12 21c-5-3.8-9-6.9-9-11A5 5 0 0 1 12 6a5 5 0 0 1 9 4c0 4.1-4 7.2-9 11Z" />
        </svg>
      ))}
    </div>
  );
}