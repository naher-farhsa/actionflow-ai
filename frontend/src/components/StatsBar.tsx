"use client";

import { Task } from "@/lib/api";
import { FiCheckSquare, FiUsers, FiAlertTriangle, FiBarChart2 } from "react-icons/fi";
import styles from "./StatsBar.module.css";

interface Props {
  tasks: Task[];
}

export default function StatsBar({ tasks }: Props) {
  const total = tasks.length;
  const assigned = tasks.filter((t) => t.owner).length;
  const done = tasks.filter((t) => t.status === "done").length;
  const highPriority = tasks.filter((t) => t.priority === "high" || t.priority === "critical").length;

  const stats = [
    { icon: <FiBarChart2 size={18} />, label: "Total Tasks", value: total, color: "var(--accent-primary)" },
    { icon: <FiUsers size={18} />, label: "Assigned", value: `${assigned}/${total}`, color: "var(--status-inprogress)" },
    { icon: <FiCheckSquare size={18} />, label: "Completed", value: done, color: "var(--status-done)" },
    { icon: <FiAlertTriangle size={18} />, label: "High Priority", value: highPriority, color: "var(--priority-high)" },
  ];

  return (
    <div className={styles.bar}>
      {stats.map((s, i) => (
        <div key={i} className={styles.stat}>
          <div className={styles.statIcon} style={{ color: s.color, background: `${s.color}15` }}>
            {s.icon}
          </div>
          <div>
            <div className={styles.statValue}>{s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
