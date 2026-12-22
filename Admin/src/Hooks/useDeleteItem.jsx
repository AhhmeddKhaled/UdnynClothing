import { useCallback, useState } from "react";
import { getToken } from "../services/UsersServices";

const API_URL = import.meta.env.VITE_API_URL;

export default function useDeleteItem(url, setData, setFeedBack) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const deleteItem = useCallback(async (id) => {
    if (!id) {
      throw new Error("ID is required");
    }

    const token = getToken();

    try {
      setIsDeleting(true);
      setError(null);

      const response = await fetch(`${API_URL}${url}${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message ||
          result?.error ||
          `Failed to delete: ${response.status}`
        );
      }

      if (typeof setData === "function") {
        setData((prevData) => ({
          ...prevData,
          products: Array.isArray(prevData?.products)
            ? prevData.products.filter(
              (item) => String(item._id) !== String(id)
            )
            : prevData?.products,
        }));
      }

      setFeedBack?.({
        message: result.message || "تم حذف المنتج بنجاح",
        status: "success",
      });
      console.log("DELETE FEEDBACK SENT:", result.message);

      return result;
    } catch (err) {
      setError(err.message);

      setFeedBack?.({
        message: err.message,
        status: "error",
      });

      throw err;
    } finally {
      setIsDeleting(false);
    }
  }, [url, setData, setFeedBack]);

  return { deleteItem, isDeleting, error };
}