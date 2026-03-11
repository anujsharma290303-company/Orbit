import styles from "./LanguageBar.module.css";

type LanguageEntry = {
  name: string;
  percentage: number;
  color: string;
};

type LanguageBarProps = {
  languages: LanguageEntry[];
};

export function LanguageBar({ languages }: LanguageBarProps) {
  return (
    <div className={styles.container}>
      <div className={styles.bar}>
        {languages.map((lang) => (
          <div
            key={lang.name}
            data-testid="language-segment"
            className={styles.segment}
            style={{
              width: `${lang.percentage}%`,
              backgroundColor: lang.color,
            }}
          >
            <span className={styles.label}>{lang.name}</span>
            <span className={styles.percentage}>{`${lang.percentage}%`}</span>
          </div>
        ))}
      </div>

      <div className={styles.legend}>
        {languages.map((lang) => (
          <div key={lang.name} className={styles.legendItem}>
            <span
              className={styles.dot}
              style={{ backgroundColor: lang.color }}
            />
            <span className={styles.legendLabel}>{lang.name}</span>
            <span className={styles.percentage}>{`${lang.percentage}%`}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
