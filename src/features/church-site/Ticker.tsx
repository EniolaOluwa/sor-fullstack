import styles from "./Ticker.module.css";

type TickerProps = {
  phrase: string;
};

const ITEMS = [0, 1, 2, 3, 4];

export default function Ticker({ phrase }: TickerProps) {
  return (
    <div className={styles.ticker} aria-hidden="true">
      <div className={styles.track}>
        {[0, 1].map((group) => (
          <div key={group} className={styles.group}>
            {ITEMS.map((item) => (
              <span
                key={item}
                className={item % 2 === 0 ? styles.solid : styles.outline}
              >
                {phrase}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
