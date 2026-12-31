
import { useCallback, useState } from "react";
import { getToken } from "../services/UsersServices";
import { getFeedback } from "../utils/feedbackUtils";

const API_URL = import.meta.env.VITE_API_URL;

export default function useDeleteItem(
  url,
  setData,
  setFeedBack,
  t,
  dataKey
) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const deleteItem = useCallback(async (id, messages = {}) => {
    if (!id) {
      throw new Error("ID is required");
    }

    const token = getToken();

    try {
      setIsDeleting(true);
      setError(null);

      console.log("DELETE URL:", `${API_URL}${url}${id}`);
      console.log("DELETE ID:", id);

      const response = await fetch(`${API_URL}${url}${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result?.success === false) {
        const err = new Error(
          result?.message ||
          result?.error ||
          `Failed to delete: ${response.status}`
        );

        err.status = response.status;
        err.data = result;

        throw err;
      }

      // Update local data
      if (typeof setData === "function") {
        setData((prevData) => ({
          ...prevData,
          [dataKey]: Array.isArray(prevData?.[dataKey])
            ? prevData[dataKey].filter(
              (item) => String(item._id) !== String(id)
            )
            : prevData?.[dataKey],
        }));
      }

      // Success Feedback
      setFeedBack?.(
        getFeedback(
          { data: result, status: response.status },
          t,
          messages
        )
      );

      return result;

    } catch (err) {
      setError(err);

      setFeedBack?.(
        getFeedback(err, t, messages)
      );

      throw err;

    } finally {
      setIsDeleting(false);
    }
  }, [url, setData, setFeedBack, t, dataKey]);

  return { deleteItem, isDeleting, error };
}
