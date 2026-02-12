import Link from "next/link";
import { FiMic, FiFileText, FiZap, FiSend, FiShield, FiCpu } from "react-icons/fi";
import styles from "./page.module.css";

const features = [
  {
    icon: <FiMic />,
    title: "Live Transcription",
    desc: "Record meetings with your microphone — real-time speech-to-text powered by the Web Speech API.",
  },
  {
    icon: <FiCpu />,
    title: "Local AI Extraction",
    desc: "Ollama runs entirely on your machine. Your data never leaves your network. Zero API costs.",
  },
  {
    icon: <FiFileText />,
    title: "Structured Tasks",
    desc: "Every action item gets a clear title, owner, deadline, and priority — parsed automatically.",
  },
  {
    icon: <FiSend />,
    title: "Push to Tools",
    desc: "Export tasks to Jira, Trello, Notion, CSV, or JSON with a single click.",
  },
  {
    icon: <FiShield />,
    title: "100% Private",
    desc: "No cloud. No third-party APIs. Everything runs locally with Ollama and your own database.",
  },
  {
    icon: <FiZap />,
    title: "Instant Results",
    desc: "Paste a transcript and get structured tasks in seconds — no manual note-taking.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroBg} />
        <div className={styles.orbs}>
          <div className={`${styles.orb} ${styles.orb1}`} />
          <div className={`${styles.orb} ${styles.orb2}`} />
          <div className={`${styles.orb} ${styles.orb3}`} />
        </div>

        <div className={styles.heroContent}>
          <span className={styles.heroTagline}>
            <FiZap size={14} />
            Powered by Ollama — 100% Local AI
          </span>
          <h1 className={styles.heroTitle}>
            Turn Meetings Into
            <br />
            Actionable Tasks
          </h1>
          <p className={styles.heroSubtitle}>
            Record or paste your meeting transcript. Our AI extracts tasks,
            assigns owners, sets deadlines, and pushes them to your favorite
            tools — all running locally on your machine.
          </p>
          <div className={styles.heroCta}>
            <Link href="/dashboard" className="btn-primary">
              <FiZap size={16} />
              Open Dashboard
            </Link>
            <a href="#features" className="btn-secondary">
              Learn More
            </a>
          </div>
        </div>
      </section>

      <section id="features" className={styles.features}>
        {features.map((f, i) => (
          <div
            key={i}
            className={`glass-card ${styles.featureCard} animate-fade-in-up`}
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className={styles.featureIcon}>{f.icon}</div>
            <h3 className={styles.featureTitle}>{f.title}</h3>
            <p className={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </section>
    </>
  );
}
