
import "./ChangeOrderStatus.css";

import { useEffect, useState } from "react";

import {
  STATUSES,
  StatusTransitions,
} from "../../../services/OrdersServices.js";

import useUpdateData from "../../../Hooks/useUpdateData";
import { useLanguage } from "../../../context/LanguageContext";

import { GoDotFill } from "react-icons/go";
import { HiArrowLongRight } from "react-icons/hi2";

export default function ChangeOrderStatus({
  status,
  id,
  onStatusUpdated,
  onClose,
  setFeedBack,
}) {
  const { t } = useLanguage();

  const originalStatus =
    typeof status === "object" ? status?.key : status;

  const [currentStatus, setCurrentStatus] = useState(originalStatus);

  useEffect(() => {
    setCurrentStatus(originalStatus);
  }, [originalStatus]);

  const { updateData, loading } = useUpdateData(
    "/api/orders",
    setFeedBack,
    t,
  );

  const handleStatusChange = async (
    newStatus,
    isCurrentStatus,
    canTransitions,
  ) => {
    if (isCurrentStatus || !canTransitions || loading) return;

    const previousStatus = currentStatus;

    // تحديث الواجهة فورًا
    setCurrentStatus(newStatus);
    onStatusUpdated?.(newStatus);

    try {
      const result = await updateData(
        `${id}/status`,
        { status: newStatus },
        {
          success: t("orders", "orderStatusUpdated"),
        },
      );

      if (result) {
        onClose?.();
      } else {
        // الرجوع للحالة القديمة لو لم يتم التحديث
        setCurrentStatus(previousStatus);
        onStatusUpdated?.(previousStatus);
      }
    } catch (err) {
      // الرجوع للحالة القديمة عند فشل الطلب
      setCurrentStatus(previousStatus);
      onStatusUpdated?.(previousStatus);

      console.error("Update order status failed:", err);
    }
  };

  return (
    <section className="change-order-status-container">
      <div className="change-order-status-header">
        <span className="change-order-status-title">
          Change status. Statuses only move forward.
        </span>
      </div>

      <ul className="change-order-status-items">
        {STATUSES(t).map((st) => {
          const { isCurrentStatus, canTransitions } =
            StatusTransitions({
              status: currentStatus,
              currentStatus: st.key,
            });

          return (
            <li
              className={`
                change-order-status-item
                change-order-status-item-${st.key}
                ${currentStatus === st.key ? "currentStatus" : "disabled"}
                ${canTransitions ? "transition" : "notTransition"}
              `}
              key={st.key}
              onClick={() =>
                handleStatusChange(
                  st.key,
                  isCurrentStatus,
                  canTransitions,
                )
              }
            >
              <span className="change-order-status-item-dot">
                <GoDotFill />
              </span>

              <div className="change-order-status-item-text">
                <span className="change-order-status-item-text-status">
                  {loading && canTransitions
                    ? "Loading..."
                    : st.value}
                </span>

                <span className="change-order-status-item-text-des">
                  {isCurrentStatus && "Current Status"}

                  {!isCurrentStatus &&
                    (canTransitions
                      ? "You can go here"
                      : "You cannot jump")}
                </span>
              </div>

              {st.key === currentStatus && (
                <span className="arrow">
                  <HiArrowLongRight />
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
