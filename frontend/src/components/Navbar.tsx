"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiActivity, FiHome, FiGrid, FiZap } from "react-icons/fi";
import { checkHealth } from "@/lib/api";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();
  const [ollamaOk, setOllamaOk] = useState(false);

  useEffect(() => {
    checkHealth()
      .then((h) => setOllamaOk(h.ollama_connected))
      .catch(() => setOllamaOk(false));

    const interval = setInterval(() => {
      checkHealth()
        .then((h) => setOllamaOk(h.ollama_connected))
        .catch(() => setOllamaOk(false));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const links = [
    { href: "/", label: "Home", icon: <FiHome size={16} /> },
    { href: "/dashboard", label: "Dashboard", icon: <FiGrid size={16} /> },
  ];

  return (
    <nav className={styles.navbar}>
      <Link href="/" className={styles.logo}>
        <span className={styles.logoIcon}><FiZap size={18} /></span>
        TaskBot
      </Link>

      <div className={styles.navLinks}>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`${styles.navLink} ${pathname === l.href ? styles.navLinkActive : ""}`}
          >
            {l.icon}
            {l.label}
          </Link>
        ))}

        <div
          className={styles.navLink}
          title={ollamaOk ? "Ollama connected" : "Ollama offline"}
        >
          <FiActivity size={14} />
          <span
            className={`${styles.healthDot} ${!ollamaOk ? styles.healthDotOff : ""}`}
          />
        </div>
      </div>
    </nav>
  );
}
