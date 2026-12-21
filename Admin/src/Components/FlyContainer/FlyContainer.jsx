
import styles from "./FlyContainer.module.css";
import { IoClose } from "react-icons/io5";

export default function FlyContainer({
  children,
  isOpen,
  setIsOpen,
  className = "",
}) {
  if (!isOpen) return null;

  return (
    <section className={`${styles.flyContainer} ${className}`}>
      <span
        className={styles.closeFly}
        onClick={() => setIsOpen(false)}
        role="button"
      >
        <IoClose size={24} />
      </span>

      {children}
    </section>
  );
}
