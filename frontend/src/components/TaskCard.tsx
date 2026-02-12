"use client";

import { useState } from "react";
import { FiEdit3, FiTrash2, FiCheck, FiX, FiUser, FiCalendar, FiFlag } from "react-icons/fi";
import { Task, updateTask, deleteTask } from "@/lib/api";
import toast from "react-hot-toast";
import styles from "./TaskCard.module.css";

interface Props {
  task: Task;
  onUpdate: () => void;
  index: number;
}

export default function TaskCard({ task, onUpdate, index }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: task.title,
    owner: task.owner || "",
    deadline: task.deadline || "",
    priority: task.priority,
    status: task.status,
    description: task.description || "",
  });

  const handleSave = async () => {
    try {
      await updateTask(task.id, form);
      toast.success("Task updated");
      setEditing(false);
      onUpdate();
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask(task.id);
      toast.success("Task deleted");
      onUpdate();
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleStatusCycle = async () => {
    const order: Task["status"][] = ["todo", "in_progress", "done"];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    try {
      await updateTask(task.id, { status: next });
      onUpdate();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const statusLabel = (s: string) => s.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  if (editing) {
    return (
      <div
        className={`glass-card ${styles.card} ${styles.editing}`}
        style={{ animationDelay: `${index * 0.05}s` }}
      >
        <input
          className={styles.editInput}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Task title"
        />
        <textarea
          className={styles.editTextarea}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Description"
          rows={2}
        />
        <div className={styles.editRow}>
          <input
            className={styles.editInputSm}
            value={form.owner}
            onChange={(e) => setForm({ ...form, owner: e.target.value })}
            placeholder="Owner"
          />
          <input
            className={styles.editInputSm}
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            placeholder="Deadline"
          />
          <select
            className={styles.editSelect}
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Task["priority"] })}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div className={styles.editActions}>
          <button className="btn-primary" onClick={handleSave} style={{ padding: "8px 18px", fontSize: "0.85rem" }}>
            <FiCheck size={14} /> Save
          </button>
          <button className="btn-secondary" onClick={() => setEditing(false)} style={{ padding: "8px 18px", fontSize: "0.85rem" }}>
            <FiX size={14} /> Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`glass-card ${styles.card} animate-slide-in`}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className={styles.cardHeader}>
        <h4 className={styles.title}>{task.title}</h4>
        <div className={styles.actions}>
          <button className={styles.iconBtn} onClick={() => setEditing(true)} title="Edit">
            <FiEdit3 size={14} />
          </button>
          <button className={styles.iconBtn} onClick={handleDelete} title="Delete">
            <FiTrash2 size={14} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className={styles.desc}>{task.description}</p>
      )}

      <div className={styles.meta}>
        {task.owner && (
          <span className={styles.metaItem}>
            <FiUser size={12} /> {task.owner}
          </span>
        )}
        {task.deadline && (
          <span className={styles.metaItem}>
            <FiCalendar size={12} /> {task.deadline}
          </span>
        )}
        <span className={`badge badge-${task.priority}`}>
          <FiFlag size={10} /> {task.priority}
        </span>
        <button
          className={`badge badge-${task.status} ${styles.statusBtn}`}
          onClick={handleStatusCycle}
          title="Click to change status"
        >
          {statusLabel(task.status)}
        </button>
      </div>
    </div>
  );
}
