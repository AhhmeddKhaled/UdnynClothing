import { useState } from "react";
import { NavLink } from "react-router-dom";
import styles from "./Dropdown.module.css";

import { MdKeyboardArrowDown } from "react-icons/md";

export default function Dropdown({ label, icon = null, onSelect, options, to , classess}) {
  const [open, setOpen] = useState(false);

  const handleOptionSelect = () => {
    onSelect(options);
  };

  const handleOpenMenu = () => {
    setOpen(!open)
  }

  return (
    <div className={` ${styles.dropdown} ${classess} ${open ? styles.open : ""}`} >
      <button className={styles.dropdownButton} onClick={() => setOpen(!open)}>
        {icon && <span className={styles.icon}>{icon}</span>}
        {label}

        <span className={styles.arrowIcon}>
          <MdKeyboardArrowDown size={20} className={open ? styles.open : styles.close} onClick={() => handleOpenMenu()} />
        </span>
      </button>


      {open && (
        <div className={styles.dropdownMenu}>
          <ul>
            {options.map((option) => (
              <li
                key={option.to}
                className={styles.dropdownMenuItem}
              >
                <NavLink
                  to={option.to}
                  onClick={() => handleOptionSelect(option)}
                  className={styles.dropdownMenuLink}
                >
                  {option.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}


    </div>
  );
}
