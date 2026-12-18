const FLAKES = Array.from({ length: 32 }, (_, index) => ({
  left: `${(index * 47) % 100}%`,
  delay: `${(index * 0.65) % 12}s`,
  duration: `${15 + (index % 10)}s`,
  size: `${4 + (index % 6)}px`,
  opacity: 0.28 + (index % 5) * 0.1,
  drift: `${(index % 2 === 0 ? -1 : 1) * (10 + (index % 24))}px`,
}));

export default function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="flake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            ["--drift" as string]: flake.drift,
          }}
        />
      ))}
    </div>
  );
}
