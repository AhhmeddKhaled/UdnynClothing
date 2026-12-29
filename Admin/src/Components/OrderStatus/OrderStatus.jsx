import styles from "./OrderStatus.module.css";

import { GoDotFill } from "react-icons/go";
import { MdArrowDropDown } from "react-icons/md";

export default function OrderStatus({
  status,
  change = false,
  onClose = null,
}) {

  const statusKey =
    typeof status === "object" ? status?.key : status;

  const statusLabel =
    typeof status === "object" ? status?.value : status;

  return (
    <span
      className={[
        styles.orderStatus,
        styles[`orderStatus${statusKey}`],
        statusKey,
        change ? styles.change : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onClose}
    >
      <span className={`${styles.statusIcon} ${statusKey}`}>
        <GoDotFill size={16} />
      </span>

      {statusLabel}

      {change && <MdArrowDropDown size={16} />}
    </span>
  );
}