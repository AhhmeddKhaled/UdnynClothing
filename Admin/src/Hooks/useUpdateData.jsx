
import { useState, useCallback } from "react";
import { getToken } from "../services/UsersServices.js";
import { getFeedback } from "../utils/feedbackUtils.js";

const API_URL = import.meta.env.VITE_API_URL;

export default function useUpdateData(url, setFeedBack, t) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const updateData = useCallback(
    async (id, updates, messages = {}) => {
      if (!id) {
        throw new Error("ID is required");
      }

      if (
        !updates ||
        typeof updates !== "object" ||
        Array.isArray(updates)
      ) {
        throw new Error("Updates must be an object");
      }

      try {
        setIsUpdating(true);
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_URL}${url}/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify(updates),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || data?.success === false) {
          const err = new Error(
            data?.message ||
            data?.error ||
            `Failed to update: ${response.status}`
          );

          err.status = response.status;
          err.data = data;

          throw err;
        }
        setFeedBack?.(
          getFeedback(
            { data, status: response.status },
            t,
            messages
          )
        );

        return data;

      } catch (err) {
        setError(err);

        setFeedBack?.(
          getFeedback(err, t, messages)
        );

        throw err;

      } finally {
        setIsUpdating(false);
        setLoading(false);
      }
    },
    [url, setFeedBack, t]
  );

  return {
    updateData,
    isUpdating,
    error,
    loading,
  };
}
