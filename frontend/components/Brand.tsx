import styles from "./Brand.module.css";

export default function Brand() {
  return (
    <span className={styles.brand}>
      <span className={styles.plate}>
        <img src="/brand/khe.webp" width="320" height="166" alt="" />
      </span>
      <span className={styles.name}>Kallyanpur <span>Housing Estate</span></span>
    </span>
  );
}
