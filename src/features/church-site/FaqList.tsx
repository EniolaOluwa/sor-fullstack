import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/website/schema";
import styles from "./FaqList.module.css";

type FaqListProps = {
  items: FaqItem[];
};

/**
 * Native disclosure FAQ — keyboard accessible, works without JavaScript and
 * opens the first question by default.
 */
export default function FaqList({ items }: FaqListProps) {
  return (
    <div className={styles.list}>
      {items.map((item, index) => (
        <details
          key={item.question}
          name="page-faq"
          className={styles.item}
          open={index === 0}
        >
          <summary className={styles.summary}>
            <span className={styles.question}>{item.question}</span>
            <span className={styles.icon} aria-hidden="true">
              <Plus size={18} strokeWidth={2.25} />
            </span>
          </summary>
          <div className={styles.answer}>
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
