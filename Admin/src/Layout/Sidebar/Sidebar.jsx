
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import styles from "./Sidebar.module.css";

import { useTheme } from "../../context/ThemeContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

import { useSidebarLogic } from "../../UI_Logic/SidebarLogic.jsx";

import {
  getLoginTime,
  getRole,
} from "../../services/UsersServices.js";

// Import Components 
import Dropdown from "../../Components/Dropdwon/Dropdown.jsx";
import Notifications from "../../Components/ToolBar/Notifications.jsx";
import Language from "../../Components/ToolBar/Language.jsx";

import { RxDashboard } from "react-icons/rx";
import { PiStorefrontThin } from "react-icons/pi";
import { GrCatalog } from "react-icons/gr";
import { HiOutlineUsers } from "react-icons/hi2";
import { MdDarkMode } from "react-icons/md";
import { CiLight, CiSettings, CiShoppingCart } from "react-icons/ci";
import { RiLogoutBoxRLine } from "react-icons/ri";
import { IoListCircleOutline } from "react-icons/io5";



const NAV_ITEMS = [
  {
    path: "/dashboard",
    labelKey: "dashboard",
    icon: <RxDashboard size={20} />,
  },
  {
    path: "/products",
    labelKey: "products",
    icon: <PiStorefrontThin size={20} />,
  },
  {
    path: "/sales",
    labelKey: "sales",
    icon: <CiShoppingCart size={20} />,
  },
  {
    path: "/purchases",
    labelKey: "purchases",
    icon: <CiShoppingCart size={20} />,
  },
  {
    path: "/suppliers",
    labelKey: "suppliers",
    icon: <CiShoppingCart size={20} />,
  },
  {
    path: "/catalog",
    labelKey: "catalog",
    icon: <GrCatalog size={20} />,
  },
  {
    path: "/users",
    labelKey: "users",
    icon: <HiOutlineUsers size={20} />,
  },
];

export default function Sidebar({ user, onLogout }) {
  const { theme, toggleTheme } = useTheme();
  const { toggleLanguage, language, t } = useLanguage();

  const {
    open,
    handleNavigation,
    handleLogout,
    handleSettings,
    handleOpenMenu,
    handleCloseMenu,
  } = useSidebarLogic(onLogout);

  const currentUser = getRole();

  const isAdmin = currentUser === "admin";
  // const isModerator = currentUser === "moderator";

  const loginTime = getLoginTime();

  const formattedLoginTime = loginTime
    ? loginTime.toLocaleTimeString(
      language === "ar" ? "ar-EG" : "en-US",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    )
    : null;

  const themeLabel =
    theme === "dark"
      ? t("sidebar", "switchToLightMode")
      : t("sidebar", "switchToDarkMode");

  const routes = {
    allOrders: "/orders",
    addOrder: "/orders/new",
  };


  return (
    <>
      {/* Mobile Topbar */}
      <header className={styles.sbTopbar}>
        <button
          type="button"
          className={styles.sbBurger}
          onClick={open ? handleCloseMenu : handleOpenMenu}
          aria-label={
            open
              ? t("sidebar", "closeMenu")
              : t("sidebar", "openMenu")
          }
          aria-expanded={open}
          aria-controls="admin-sidebar"
        >
          <span />
          <span />
          <span />
        </button>

        <span className={styles.sbTopbarTitle}>Udnyn</span>

        <button
          type="button"
          className={styles.sbThemeBtn}
          onClick={toggleTheme}
          aria-label={themeLabel}
        >
          {theme === "dark" ? <CiLight /> : <MdDarkMode />}
        </button>
      </header>

      {/* Mobile Overlay */}
      <button
        type="button"
        className={[
          styles.sbOverlay,
          open ? styles.sbOverlayOpen : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={handleCloseMenu}
        aria-label={t("sidebar", "closeNavigation")}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
      />

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={[
          styles.sbAside,
          open ? styles.sbOpen : "",
          language === "ar" ? styles.rtl : styles.ltr,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label={t("sidebar", "mainNavigation")}
        dir={language === "ar" ? "rtl" : "ltr"}
      >
        {/* Brand */}
        <div className={styles.sbBrand}>
          <div>
            <h1>Udnyn</h1>
          </div>

          <button
            type="button"
            className={styles.sbThemeBtn}
            onClick={toggleTheme}
            aria-label={themeLabel}
          >
            {theme === "dark" ? <CiLight /> : <MdDarkMode />}
          </button>
        </div>

        {/* Navigation */}
        <nav className={styles.sbNav}>
          {NAV_ITEMS.slice(0, 4).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `${styles.sbItem} ${isActive ? styles.active : ""}`
              }
              aria-disabled={!isAdmin}
              disabled={!isAdmin}
              tabIndex={isAdmin ? 0 : -1}
              onClick={() => handleNavigation()}
            >
              <span className={styles.icon}>
                {item.icon}
              </span>

              <span className={styles.label}>
                {t("sidebar", item.labelKey)}
              </span>
            </NavLink>
          ))}

          {/* Orders Dropdown */}
          <Dropdown
            classes={styles.sbItem}
            icon={<IoListCircleOutline size={24} />}
            label={t("sidebar", "orders")}
            options={[
              {
                label: t("sidebar", "All Orders"),
                to: "/orders",
              },
              {
                label: t("sidebar", "Add Order"),
                to: "/orders/new",
              },
            ]}
          />

          {/* Users */}
          {NAV_ITEMS.slice(4).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `${styles.sbItem} ${isActive ? styles.active : ""}`
              }
              aria-disabled={!isAdmin}
              tabIndex={isAdmin ? 0 : -1}
            >
              <span className={styles.icon}>
                {item.icon}
              </span>

              <span className={styles.label}>
                {t("sidebar", item.labelKey)}
              </span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <nav>
            <li>
              <Notifications classes={styles.notifi} />
            </li>
            <li>
              <Language classes={styles.lang} />
            </li>
          </nav>
        </div>

        {/* Bottom Area */}
        <div className={styles.sbBottom}>
          {/* Current User */}
          <div className={styles.sbUser}>
            <div className={styles.sbUserAvatar}>
              {(user?.name?.charAt(0) || "U").toUpperCase()}
            </div>

            <div className={styles.sbUserInfo}>
              <div className={styles.sbUserMain}>
                <b>
                  {user?.name || t("sidebar", "user")}
                </b>

                <span className={styles.sbUserRole}>
                  {currentUser
                    ? t("sidebar", currentUser) || currentUser
                    : t("sidebar", "user")}
                </span>
              </div>

              <span className={styles.sbSessionTime}>
                {formattedLoginTime
                  ? `${t("sidebar", "loggedInAt")} ${formattedLoginTime}`
                  : t("sidebar", "loginTimeUnavailable")}
              </span>
            </div>
          </div>

          {/* Language Switch */}
          <button
            type="button"
            className={styles.sbBottomItem}
            onClick={toggleLanguage}
            aria-label={t("sidebar", "switchLanguage")}
          >
            <span>
              {language === "ar" ? "English" : "العربية"}
            </span>
          </button>

          {/* Settings */}
          <button
            type="button"
            className={styles.sbBottomItem}
            onClick={() => {
              handleCloseMenu();
              handleSettings();
            }}
          >
            <CiSettings size={20} />
            <span>{t("sidebar", "settings")}</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            className={[
              styles.sbBottomItem,
              styles.sbLogout,
            ].join(" ")}
            onClick={handleLogout}
          >
            <RiLogoutBoxRLine />
            <span>{t("sidebar", "logout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
