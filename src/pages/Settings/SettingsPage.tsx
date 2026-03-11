import { useState } from "react";
import { useFavourites } from "../../contexts/favourites/useFavourites";
import { useTheme } from "../../contexts/Theme/useTheme";
import { useSearchHistory } from "../../contexts/SearchHistory/SearchHistoryContext";
import { Modal } from "../../components/generic/modal/Modal";
import styles from "./SettingsPage.module.css";

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { clearAll } = useFavourites();
  const { clearHistory } = useSearchHistory();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [token, setToken] = useState("");
  const [isTestingToken, setIsTestingToken] = useState(false);
  const [tokenStatus, setTokenStatus] = useState<"valid" | "invalid" | null>(
    null,
  );

  function handleConfirmClear() {
    clearAll();
    setIsModalOpen(false);
  }

  async function handleTestConnection() {
    if (!token.trim()) {
      setTokenStatus("invalid");
      return;
    }

    setIsTestingToken(true);
    setTokenStatus(null);

    try {
      const response = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${token.trim()}`,
        },
      });

      setTokenStatus(response.ok ? "valid" : "invalid");
    } catch {
      setTokenStatus("invalid");
    } finally {
      setIsTestingToken(false);
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Settings</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Appearance</h2>
        <div className={styles.row}>
          <div className={styles.rowInfo}>
            <span className={styles.rowLabel}>Theme</span>
            {/* lowercase to match: expect(screen.getByText("light")) */}
            <span className={styles.rowValue}>
              {theme === "light" ? "light" : "dark"}
            </span>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="toggleTheme"
            className={styles.button}
          >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Data</h2>
        <div className={styles.row}>
          <div className={styles.rowInfo}>
            <span className={styles.rowLabel}>Favourites</span>
            <span className={styles.rowValue}>
              Clear all saved repos and stories
            </span>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            aria-label="Clear favourites"
            className={`${styles.button} ${styles.dangerButton}`}
          >
            Clear Favourites
          </button>
        </div>
        <div className={styles.row}>
          <div className={styles.rowInfo}>
            <span className={styles.rowLabel}>Search History</span>
            <span className={styles.rowValue}>Clear recent search terms</span>
          </div>
          <button
            onClick={clearHistory}
            aria-label="Clear search history"
            className={styles.button}
          >
            Clear History
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>GitHub Token</h2>
        <div className={styles.rowInfo}>
          <label className={styles.rowLabel} htmlFor="github-token-input">
            Personal Access Token
          </label>
          <span className={styles.rowValue}>
            Used only to test your GitHub API connection
          </span>
        </div>
        <div className={styles.tokenRow}>
          <input
            id="github-token-input"
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            className={styles.tokenInput}
            placeholder="Enter GitHub token"
          />
          <button
            onClick={handleTestConnection}
            className={styles.button}
            disabled={isTestingToken}
          >
            {isTestingToken ? "Testing..." : "Test Connection"}
          </button>
        </div>
        {tokenStatus === "valid" && (
          <p className={styles.tokenSuccess}>Connection successful.</p>
        )}
        {tokenStatus === "invalid" && (
          <p className={styles.tokenError}>Connection failed. Check token.</p>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>About</h2>
        <div className={styles.aboutList}>
          <div className={styles.aboutItem}>
            <span className={styles.rowLabel}>GitHub API</span>
            <span className={styles.rowValue}>api.github.com</span>
          </div>
          <div className={styles.aboutItem}>
            <span className={styles.rowLabel}>Hacker News API</span>
            <span className={styles.rowValue}>hacker-news.firebaseio.com</span>
          </div>
          <div className={styles.aboutItem}>
            <span className={styles.rowLabel}>REST Countries API</span>
            <span className={styles.rowValue}>restcountries.com</span>
          </div>
          <div className={styles.aboutItem}>
            <span className={styles.rowLabel}>Open-Meteo API</span>
            <span className={styles.rowValue}>api.open-meteo.com</span>
          </div>
        </div>
      </section>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <h2 className={styles.modalTitle}>Are you sure?</h2>
        <p className={styles.modalText}>
          This will remove all your saved repos and stories.
        </p>
        <div className={styles.modalActions}>
          <button
            onClick={() => setIsModalOpen(false)}
            aria-label="Cancel"
            className={styles.button}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmClear}
            aria-label="Confirm"
            className={`${styles.button} ${styles.dangerButton}`}
          >
            Confirm
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default SettingsPage;