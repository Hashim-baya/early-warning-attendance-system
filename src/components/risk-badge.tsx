import clsx from "clsx";

type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export const RiskBadge = ({ level }: { level: RiskLevel }) => {
  return (
    <span
      className={clsx("badge", {
        LOW: level === "LOW",
        MEDIUM: level === "MEDIUM",
        HIGH: level === "HIGH"
      })}
      style={{
        background: level === "HIGH" ? "#fee2e2" : level === "MEDIUM" ? "#fef3c7" : "#dcfce7",
        color: level === "HIGH" ? "#b91c1c" : level === "MEDIUM" ? "#92400e" : "#166534"
      }}
    >
      {level}
    </span>
  );
};
