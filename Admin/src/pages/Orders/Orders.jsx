
import styles from "./Orders.module.css";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

import { GoDownload } from "react-icons/go";
import { BsCashCoin } from "react-icons/bs";
import { ImCancelCircle } from "react-icons/im";
import { TbTruckDelivery } from "react-icons/tb";
import { VscSessionInProgress } from "react-icons/vsc";
import { SiVirustotal } from "react-icons/si";
import { CiDeliveryTruck } from "react-icons/ci";
import { HiOutlinePlus } from "react-icons/hi";

// Context
import { useLanguage } from "../../context/LanguageContext";

// Logic
import { useOrdersLogic } from "../../UI_Logic/OrdersLogic.jsx";

// Services
import { ORDERS_TABLE_DATA } from "../../services/OrdersServices.js";

// Components
import ContentHeader from "../../Components/ContentHeader/ContentHeader.jsx";
import Button from "../../Components/Button/Button";
import StatsContainer from "../../Components/StatCard/StatsContainer";
import StatCard from "../../Components/StatCard/StatCard";
import Table from "../../Components/Table/Table.jsx";
import OrderDetailsModal from "../../Components/OrderDetailsModal/OrderDetailsModal";
import Tabs from "../../Components/Tabs/Tabs";

// Toast
import { useToast } from "../../Components/Toast/Usetoast";
import Toast from "../../Components/Toast/Toast";

export default function Orders() {
  const navigate = useNavigate();
  const logic = useOrdersLogic();
  const { t } = useLanguage();

  const { toast, showToast, hideToast } = useToast();

  const {
    statuses,
    filteredOrders,
    stats,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    selectedOrder,
    setSelectedOrder,
    clearFilters,
    hasActiveFilters,
    loading,
    error,
    setError,
    exportQPExpresse,
    exportingOrders,
    refreshOrders,
    formatMoney,
    deleteOrder,
    isDeleting,
    translatedOrders,
    feedBack,
  } = logic;

  // Show Toast when feedback changes
  useEffect(() => {
    if (!feedBack?.message) return;

    showToast(
      feedBack.message,
      feedBack.status,
      {
        title: t("toast", feedBack.status),
      },
    );
  }, [feedBack, showToast, t]);

  const statusLabels = {
    all: t("orders", "all"),
    pending: t("orders", "pending"),
    preparing: t("orders", "preparing"),
    inProgress: t("orders", "inProgress"),
    shipping: t("orders", "shipping"),
    shipped: t("orders", "shipped"),
    delivered: t("orders", "delivered"),
    cancelled: t("orders", "cancelled"),
    completed: t("orders", "completed"),
  };

  const getStatusLabel = (status) =>
    statusLabels[status] ||
    status.charAt(0).toUpperCase() + status.slice(1);

  const statCards = [
    {
      title: t("orders", "revenue"),
      value: formatMoney(stats.revenue),
      description: t("orders", "excludingCancelled"),
      icon: <BsCashCoin />,
      status: "revenue",
    },
    {
      title: t("orders", "totalOrders"),
      value: stats.total,
      description: t("orders", "allOrders"),
      icon: <SiVirustotal />,
      status: "total",
    },
    {
      title: t("orders", "pending"),
      value: stats.pending,
      description: t("orders", "awaitingProcessing"),
      icon: <BsCashCoin />,
      status: "pending",
    },
    {
      title: t("orders", "inProgress"),
      value: stats.inProgress,
      description: t("orders", "confirmedOrProcessing"),
      icon: <VscSessionInProgress />,
      rateStatus: false,
      status: "preparing",
    },
    {
      title: t("orders", "shipping"),
      value: stats.shipped,
      description: t("orders", "onTheWay"),
      icon: <TbTruckDelivery />,
      status: "shipping",
    },
    {
      title: t("orders", "delivered"),
      value: stats.delivered,
      description: t("orders", "successfullyDelivered"),
      icon: <CiDeliveryTruck />,
      status: "delivered",
    },
    {
      title: t("orders", "cancelled"),
      value: stats.cancelled,
      description: t("orders", "cancelledOrders"),
      icon: <ImCancelCircle />,
      status: "cancelled",
    },
  ];

  const actions = [
    {
      element: (order) => (
        <Button
          variant="details"
          disabled={Boolean(isDeleting)}
          onClick={() => setSelectedOrder(order)}
        />
      ),
    },
    {
      element: (order) => (
        <Button
          variant="delete"
          onClick={() => deleteOrder(order?._id)}
          disabled={Boolean(isDeleting)}
        />
      ),
    },
  ];

  return (
    <section className={styles["orders-page"]}>
      {/* Toast */}
      {toast && (
        <Toast
          key={toast.id}
          {...toast}
          message={toast.message}
          status={toast.status}
          title={toast.title}
          onClose={hideToast}
          closeLabel={t("toast", "close")}
        />
      )}

      <ContentHeader
        title={t("orders", "title")}
        subTitle={t("orders", "subtitle")}
        action={
          <div className={styles["orders-header-actions"]}>
            <Button
              onClick={exportQPExpresse}
              loading={exportingOrders}
              variant="download"
            >
              <span className={styles.icon}>
                <GoDownload />
              </span>
              {t("orders", "exportFile")}
            </Button>

            <Button onClick={() => navigate("/orders/new")}>
              <HiOutlinePlus aria-hidden="true" />
              {t("orders", "addOrder")}
            </Button>
          </div>
        }
      />

      {error && (
        <div
          className={`${styles["orders-message"]} ${styles["orders-message-error"]}`}
          role="alert"
        >
          <span>{error}</span>

          <button
            type="button"
            className={styles["orders-details-button"]}
            onClick={refreshOrders}
          >
            {t("orders", "retry")}
          </button>

          <button
            type="button"
            className={styles["orders-message-dismiss"]}
            onClick={() => setError("")}
            aria-label={t("orders", "dismissError")}
          >
            ×
          </button>
        </div>
      )}

      <StatsContainer>
        {statCards.map((stat) => (
          <StatCard
            key={stat.status}
            title={stat.title}
            value={stat.value}
            description={stat.description}
            status={stat.status}
            icon={stat.icon}
            rate={stat.rate}
            rateStatus={stat.rateStatus}
          />
        ))}
      </StatsContainer>

      <section className={styles["orders-panel"]}>
        <div className={styles["orders-toolbar"]}>
          <label className={styles["orders-search"]}>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("orders", "searchPlaceholder")}
              aria-label={t("orders", "searchOrders")}
            />
          </label>

          <Button
            type="button"
            variant="text"
            radius="radius-md"
            onClick={clearFilters}
          >
            {t("orders", "clearFilters")}
          </Button>
        </div>

        <Tabs
          tabs={statuses}
          value={statusFilter}
          setValue={setStatusFilter}
          classess={styles["orders-status-tabs"]}
        />

        {loading ? (
          <div className={styles["orders-empty"]} role="status">
            <span className={styles["orders-empty-icon"]} />
            <h3>{t("orders", "loadingOrders")}</h3>
            <p>{t("orders", "pleaseWait")}</p>
          </div>
        ) : error && filteredOrders.length === 0 ? (
          <div className={styles["orders-empty"]}>
            <span className={styles["orders-empty-icon"]} />

            <h3>{t("orders", "unableToLoad")}</h3>
            <p>{t("orders", "checkConnection")}</p>

            <button
              type="button"
              className={styles["orders-reset-button"]}
              onClick={refreshOrders}
            >
              {t("orders", "tryAgain")}
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className={styles["orders-empty"]}>
            <span className={styles["orders-empty-icon"]} />

            <h3>
              {hasActiveFilters
                ? t("orders", "noMatchingOrders")
                : t("orders", "noOrdersYet")}
            </h3>

            <p>
              {hasActiveFilters
                ? t("orders", "changeSearchOrFilter")
                : t("orders", "createFirstOrder")}
            </p>

            {hasActiveFilters && (
              <Button
                type="button"
                className={styles["orders-reset-button"]}
                onClick={clearFilters}
                variant="dangerous"
              >
                {t("orders", "clearFilters")}
              </Button>
            )}
          </div>
        ) : (
          <div className={styles["orders-table-wrap"]}>
            <Table
              tableHeader={ORDERS_TABLE_DATA(t)}
              tableBody={translatedOrders}
              actions={actions}
            />
          </div>
        )}

        <footer className={styles["orders-panel-footer"]}>
          <span>{t("orders", "liveData")}</span>

          <span>
            {loading
              ? t("orders", "loading")
              : `${filteredOrders.length} ${
                  filteredOrders.length === 1
                    ? t("orders", "orderSingular")
                    : t("orders", "orderPlural")
                } ${t("orders", "shown")}`}
          </span>
        </footer>
      </section>

      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          logic={logic}
        />
      )}
    </section>
  );
}
