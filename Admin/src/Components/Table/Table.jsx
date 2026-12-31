
import { useEffect } from "react";
import styles from "./Table.module.css";
import { useLanguage } from "../../context/LanguageContext";
import useTableLogic from "../../UI_Logic/TableLogic";
import { LuArrowDownUp } from "react-icons/lu";
import FilterBox from "../FilterBox/FilterBox";

export default function Table({
  tableHeader,
  tableBody,
  actions = null,
  classess,
  onClick,
}) {
  const { language } = useLanguage();

  const {
    handleSelectAll,
    handleSelectProduct,
    formatTableItem,
    formatValue,
    getValue,
    selectedProducts,
    selectAllRef,
    allSelected,
    someSelected,
    openFilterBox,
    setOpenFilterBox
  } = useTableLogic(tableBody);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        someSelected && !allSelected;
    }
  }, [someSelected, allSelected]);

  return (
    <table
      className={`${styles.table} ${classess} ${language === "ar" ? styles.rtl : styles.ltr
        }`}
    >
      <thead>
        <tr>
          <th className={styles.productSelect}>
            <input
              ref={selectAllRef}
              type="checkbox"
              checked={allSelected}
              onChange={handleSelectAll}
              onClick={(e) => e.stopPropagation()}
              aria-label="Select all rows"
            />
          </th>

          {tableHeader.map((th) => (
            <th key={th.key}>
              {th.filter && (
                <span onClick={() => setOpenFilterBox(
                  openFilterBox === th.key ? null : th.key
                )}>
                  <LuArrowDownUp size={20} />
                </span>
              )}

              {th.label}

              {openFilterBox === th.key && th.filter && (
                <FilterBox filterBox={th.filterBox} />
              )}
            </th>
          ))}

          {actions && <th>actions</th>}
        </tr>
      </thead>

      <tbody>
        {tableBody.map((item) => {
          const id = String(item.itemId ?? item._id);

          return (
            <tr
              key={item._id ?? item.itemId}
              onClick={() => {
                onClick?.(item._id)
              }
              }
            >
              <td className={styles.productSelect}>
                <input
                  type="checkbox"
                  checked={selectedProducts.includes(id)}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(event) =>
                    handleSelectProduct(id, event.target.checked)
                  }
                  aria-label={`Select row ${id}`}
                />
              </td>

              {tableHeader.map((th) => {
                const value = getValue(item, th.key);
                const formattedValue = formatValue(value, th.key);

                return (
                  <td key={th.key}>
                    {formatTableItem(
                      th.key,
                      formattedValue,
                      item
                    )}
                  </td>
                );
              })}

              {actions && (
                <td className={styles.tableActions}>
                  {actions.map((action, i) => (
                    <span key={action.label ?? i}>
                      {typeof action.element === "function"
                        ? action.element(item)
                        : action.element}
                    </span>
                  ))}
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
