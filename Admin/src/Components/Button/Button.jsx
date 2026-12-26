
import "./Button.css";

import { FiEdit2 } from "react-icons/fi";
import {
  MdDeleteOutline,
  MdPublishedWithChanges,
} from "react-icons/md";
import { FaEye, FaPlus } from "react-icons/fa";
import { IoIosCloseCircleOutline } from "react-icons/io";
import { CiExport } from "react-icons/ci";
import { RxUpdate } from "react-icons/rx";
import { GoUpload } from "react-icons/go";


export default function Button({
  children,
  type = "button",
  className = "",
  onClick,
  load,
  disabled = false,
  loading = false,
  variant = "primary",
  radius = "radius-md",
  classess = "",
  adding = false,
  firstIcon,
  lastIcon,
  ...props
}) {
  const handleClick = onClick || load;
  const isDisabled = disabled || loading;

  const icons = {
    edit: <FiEdit2 size={16} />,
    delete: <MdDeleteOutline size={16} />,
    details: <FaEye size={24} />,
    close: <IoIosCloseCircleOutline size={28} />,
    change: <GoUpload size={16} />,
    export: <CiExport />,
  };

  return (
    <button
      {...props}
      type={type}
      className={`btn btn-${variant} btn-${radius} ${className} ${classess}`.trim()}
      onClick={(e) => {
        e.stopPropagation();
        handleClick?.(e);
      }}
      disabled={isDisabled}
      aria-busy={loading || undefined}
    >
      {icons[variant] || null}

      {firstIcon && <span className="icon">
        {firstIcon}
        </span>}

      {loading ? "Refresh..." : children}

      {lastIcon && <span className="icon">
        {lastIcon}
        </span>}

      {loading && <RxUpdate />}

      {adding && <FaPlus />}
    </button>
  );
}
