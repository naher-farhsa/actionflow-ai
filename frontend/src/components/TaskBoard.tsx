"use client";

import { Task } from "@/lib/api";
import TaskCard from "./TaskCard";
import styles from "./TaskBoard.module.css";
import { FiCircle, FiLoader, FiCheckCircle } from "react-icons/fi";

interface Props {
  tasks: Task[];
  onUpdate: () => void;
}

const COLUMNS: { key: Task["status"]; label: string; icon: React.ReactNode }[] = [
  { key: "todo", label: "To Do", icon: <FiCircle size={14} /> },
  { key: "in_progress", label: "In Progress", icon: <FiLoader size={14} /> },
  { key: "done", label: "Done", icon: <FiCheckCircle size={14} /> },
];

export default function TaskBoard({ tasks, onUpdate }: Props) {
  return (
    <div className={styles.board}>
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div key={col.key} className={styles.column}>
            <div className={styles.colHeader}>
              <span className={`${styles.colIcon} ${styles[col.key]}`}>{col.icon}</span>
              <h3 className={styles.colTitle}>{col.label}</h3>
              <span className={styles.count}>{colTasks.length}</span>
            </div>
            <div className={styles.colBody}>
              {colTasks.length === 0 && (
                <div className={styles.empty}>No tasks</div>
              )}
              {colTasks.map((task, i) => (
                <TaskCard key={task.id} task={task} onUpdate={onUpdate} index={i} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
