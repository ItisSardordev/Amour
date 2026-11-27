const PETALS = [
  { left: "7%", delay: "0s", duration: "18s", size: 9, drift: "40px", opacity: 0.4 },
  { left: "21%", delay: "5s", duration: "23s", size: 6, drift: "-28px", opacity: 0.3 },
  { left: "38%", delay: "10s", duration: "20s", size: 11, drift: "52px", opacity: 0.22 },
  { left: "57%", delay: "3s", duration: "26s", size: 7, drift: "-44px", opacity: 0.32 },
  { left: "74%", delay: "13s", duration: "19s", size: 12, drift: "26px", opacity: 0.2 },
  { left: "88%", delay: "7s", duration: "22s", size: 8, drift: "-34px", opacity: 0.36 },
];

export function Petals({ color }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {PETALS.map((petal, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size,
            opacity: petal.opacity,
            color,
            animation: `petalFall ${petal.duration} linear ${petal.delay} infinite`,
            ["--drift"]: petal.drift,
          }}
          className="absolute top-0"
          fill="currentColor"
        >
          <path d="M12 21c-5-3.8-9-6.9-9-11A5 5 0 0 1 12 6a5 5 0 0 1 9 4c0 4.1-4 7.2-9 11Z" />
        </svg>
      ))}
    </div>
  );
}