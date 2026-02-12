"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FiMic,
  FiFileText,
  FiZap,
  FiClock,
  FiTrash2,
  FiList,
} from "react-icons/fi";
import {
  createMeeting,
  listMeetings,
  getMeeting,
  deleteMeeting,
  Meeting,
  MeetingListItem,
} from "@/lib/api";
import toast from "react-hot-toast";
import AudioRecorder from "@/components/AudioRecorder";
import TaskBoard from "@/components/TaskBoard";
import StatsBar from "@/components/StatsBar";
import ExportBar from "@/components/ExportBar";
import styles from "./page.module.css";

type Tab = "text" | "audio";

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>("text");
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [activeMeeting, setActiveMeeting] = useState<Meeting | null>(null);

  const fetchMeetings = useCallback(async () => {
    try {
      const list = await listMeetings();
      setMeetings(list);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const handleSubmit = async () => {
    if (transcript.trim().length < 10) {
      toast.error("Please enter at least 10 characters of transcript");
      return;
    }
    setLoading(true);
    try {
      const meeting = await createMeeting({
        title: title.trim() || "Untitled Meeting",
        transcript: transcript.trim(),
        source: tab,
      });
      setActiveMeeting(meeting);
      toast.success(
        `Extracted ${meeting.tasks.length} task${meeting.tasks.length !== 1 ? "s" : ""} from your meeting`
      );
      setTranscript("");
      setTitle("");
      fetchMeetings();
    } catch (e: any) {
      toast.error(e.message || "Failed to process meeting");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMeeting = async (id: number) => {
    try {
      const m = await getMeeting(id);
      setActiveMeeting(m);
    } catch {
      toast.error("Failed to load meeting");
    }
  };

  const handleDeleteMeeting = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteMeeting(id);
      toast.success("Meeting deleted");
      if (activeMeeting?.id === id) setActiveMeeting(null);
      fetchMeetings();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const refreshActive = async () => {
    if (!activeMeeting) return;
    try {
      const m = await getMeeting(activeMeeting.id);
      setActiveMeeting(m);
    } catch {
      // silent
    }
  };

  const handleAudioTranscript = useCallback((text: string) => {
    setTranscript((prev) => prev + text);
  }, []);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className={`container ${styles.dashboard}`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Dashboard</h1>
          <p className={styles.headerSub}>
            Record or paste a meeting transcript to extract tasks
          </p>
        </div>
      </div>

      <div className={styles.grid}>
        {/* LEFT — Input Panel */}
        <div className={styles.inputPanel}>
          {/* Input Card */}
          <div className={`glass-card ${styles.inputPanelInner}`}>
            <div className={styles.tabs}>
              <button
                className={`${styles.tab} ${tab === "text" ? styles.tabActive : ""}`}
                onClick={() => setTab("text")}
              >
                <FiFileText size={14} /> Paste Text
              </button>
              <button
                className={`${styles.tab} ${tab === "audio" ? styles.tabActive : ""}`}
                onClick={() => setTab("audio")}
              >
                <FiMic size={14} /> Record Audio
              </button>
            </div>

            <div className={styles.tabContent}>
              <input
                className={styles.titleInput}
                placeholder="Meeting title (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              {tab === "text" ? (
                <textarea
                  className={styles.textarea}
                  placeholder="Paste your meeting transcript here...&#10;&#10;Example: &quot;John will update the API docs by Friday. Sarah needs to review the PR ASAP. We should schedule a follow-up meeting next week.&quot;"
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                />
              ) : (
                <>
                  <AudioRecorder onTranscript={handleAudioTranscript} />
                  {transcript && (
                    <textarea
                      className={styles.textarea}
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      style={{ marginTop: 12 }}
                    />
                  )}
                </>
              )}

              <div className={styles.inputFooter}>
                <span className={styles.charCount}>
                  {transcript.length} characters
                </span>
                <button
                  className="btn-primary"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner" /> Extracting...
                    </>
                  ) : (
                    <>
                      <FiZap size={16} /> Extract Tasks
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Meeting History */}
          {meetings.length > 0 && (
            <div className="glass-card" style={{ marginTop: 16 }}>
              <div className={styles.tabs}>
                <div className={styles.tab} style={{ cursor: "default", borderBottom: "none" }}>
                  <FiClock size={14} /> History
                </div>
              </div>
              <div className={styles.historyList}>
                {meetings.map((m) => (
                  <div
                    key={m.id}
                    className={`${styles.historyItem} ${activeMeeting?.id === m.id ? styles.historyItemActive : ""}`}
                    onClick={() => handleSelectMeeting(m.id)}
                  >
                    <span className={styles.historyTitle}>{m.title}</span>
                    <div className={styles.historyMeta}>
                      <span>{m.task_count} tasks</span>
                      <span>{formatDate(m.created_at)}</span>
                      <button
                        className={styles.historyDelete}
                        onClick={(e) => handleDeleteMeeting(m.id, e)}
                      >
                        <FiTrash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — Task Output */}
        <div className={styles.rightPanel}>
          {loading && (
            <div className={styles.loadingCenter}>
              <div className="spinner spinner-lg" />
              <p>Analyzing transcript with Ollama...</p>
            </div>
          )}

          {!loading && !activeMeeting && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <FiList size={48} />
              </div>
              <h3 className={styles.emptyTitle}>No meeting selected</h3>
              <p className={styles.emptyDesc}>
                Paste a transcript or record a meeting to extract tasks. Your
                extracted tasks will appear here in a Kanban board.
              </p>
            </div>
          )}

          {!loading && activeMeeting && (
            <>
              <StatsBar tasks={activeMeeting.tasks} />

              <div className={styles.section}>
                <TaskBoard
                  tasks={activeMeeting.tasks}
                  onUpdate={refreshActive}
                />
              </div>

              {activeMeeting.tasks.length > 0 && (
                <ExportBar
                  meetingId={activeMeeting.id}
                  tasks={activeMeeting.tasks}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
