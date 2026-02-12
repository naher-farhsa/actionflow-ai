"use client";

import { FiDownload, FiCopy, FiSend } from "react-icons/fi";
import { SiJira, SiTrello, SiNotion } from "react-icons/si";
import { getExportUrl, pushToIntegration, Task } from "@/lib/api";
import toast from "react-hot-toast";
import styles from "./ExportBar.module.css";

interface Props {
  meetingId: number;
  tasks: Task[];
}

export default function ExportBar({ meetingId, tasks }: Props) {
  const taskIds = tasks.map((t) => t.id);

  const handleCopy = () => {
    const md = tasks
      .map(
        (t) =>
          `| ${t.title} | ${t.owner || "-"} | ${t.deadline || "-"} | ${t.priority} | ${t.status.replace("_", " ")} |`
      )
      .join("\n");
    const header = "| Task | Owner | Deadline | Priority | Status |\n|---|---|---|---|---|\n";
    navigator.clipboard.writeText(header + md);
    toast.success("Copied to clipboard as markdown table");
  };

  const handlePush = async (provider: "jira" | "trello" | "notion") => {
    try {
      const res = await pushToIntegration(provider, taskIds);
      toast.success(res.message);
    } catch (e: any) {
      toast.error(e.message || `Failed to push to ${provider}`);
    }
  };

  return (
    <div className={styles.bar}>
      <span className={styles.label}>
        <FiSend size={14} />
        Export
      </span>
      <div className={styles.actions}>
        <a href={getExportUrl(meetingId, "json")} className="btn-secondary" download>
          <FiDownload size={14} /> JSON
        </a>
        <a href={getExportUrl(meetingId, "csv")} className="btn-secondary" download>
          <FiDownload size={14} /> CSV
        </a>
        <button className="btn-secondary" onClick={handleCopy}>
          <FiCopy size={14} /> Clipboard
        </button>

        <div className={styles.divider} />

        <button className={styles.integrationBtn} onClick={() => handlePush("jira")} title="Push to Jira">
          <SiJira size={16} /> Jira
        </button>
        <button className={styles.integrationBtn} onClick={() => handlePush("trello")} title="Push to Trello">
          <SiTrello size={16} /> Trello
        </button>
        <button className={styles.integrationBtn} onClick={() => handlePush("notion")} title="Push to Notion">
          <SiNotion size={16} /> Notion
        </button>
      </div>
    </div>
  );
}
