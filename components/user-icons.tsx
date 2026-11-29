export function UserIcon({ name }: { name: string }) {
  const common = {
    viewBox: "0 0 32 32",
    width: 28,
    height: 28,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "Car") {
    return (
      <svg {...common}>
        <path d="M6 18h20v5H6z" />
        <path d="M8 18l2.5-6h11L24 18" />
        <circle cx="10" cy="23" r="1.6" fill="currentColor" stroke="none" />
        <circle cx="22" cy="23" r="1.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "Motorcycle") {
    return (
      <svg {...common}>
        <circle cx="9" cy="22" r="3.2" />
        <circle cx="23" cy="22" r="3.2" />
        <path d="M12 22h6l3-7h4" />
        <path d="M16 15l-3-5h5" />
      </svg>
    );
  }
  if (name === "Bicycle") {
    return (
      <svg {...common}>
        <circle cx="9" cy="22" r="3.4" />
        <circle cx="23" cy="22" r="3.4" />
        <path d="M9 22l5-8h5l4 8" />
        <path d="M14 14l-2-4h4" />
      </svg>
    );
  }
  if (name === "On foot") {
    return (
      <svg {...common}>
        <circle cx="16" cy="7" r="2.2" fill="currentColor" stroke="none" />
        <path d="M16 10v7l-4 8" />
        <path d="M16 17l4 7" />
        <path d="M12 15h8" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="16" cy="16" r="8" />
      <path d="M13 13.5a3 3 0 1 1 3.5 2.9c-.8.4-1.2 1-1.2 2" />
      <path d="M16 22.5h.1" />
    </svg>
  );
}
