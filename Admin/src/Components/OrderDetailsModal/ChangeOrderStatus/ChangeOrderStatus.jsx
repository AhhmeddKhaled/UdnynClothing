
import "./ChangeOrderStatus.css";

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

    try {
      const result = await updateData(
        `${id}/status`,
        { status: newStatus },
        {
          success: t("orders", "orderStatusUpdated"),
        },
      );

      if (result) {
        onStatusUpdated?.(newStatus);
        onClose();
      }
    } catch (err) {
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
        {STATUSES.map((st) => {
          const { isCurrentStatus, canTransitions } =
            StatusTransitions({
              status,
              currentStatus: st,
            });

          return (
            <li
              className={`
                change-order-status-item
                change-order-status-item-${st}
                ${status === st ? "currentStatus" : "disabled"}
                ${canTransitions ? "transition" : "notTransition"}
              `}
              key={st}
              onClick={() =>
                handleStatusChange(
                  st,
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
                  {loading && canTransitions ? "Loading..." : st}
                </span>

                <span className="change-order-status-item-text-des">
                  {isCurrentStatus && "Current Status"}

                  {!isCurrentStatus &&
                    (canTransitions
                      ? "You can go here"
                      : "You cannot jump")}
                </span>
              </div>

              {st === status && (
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
