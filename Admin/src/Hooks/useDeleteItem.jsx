
import { useCallback, useState } from "react";
import { getToken } from "../services/UsersServices";

const API_URL = import.meta.env.VITE_API_URL;

export default function useDeleteItem(url, setData) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedBack, setFeedBack] = useState({});
  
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

      // Update products inside API response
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

      
      setFeedBack({message: result.message, status: result.success ? "success" : "error"});

      return result;

    } catch (err) {
      setError(err.message);
      throw err;

    } finally {
      setIsDeleting(false);
    }
  }, [url, setData]);

  return { deleteItem, isDeleting, error, feedBack };
}
