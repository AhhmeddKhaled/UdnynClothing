import { useState, useCallback } from "react";
import { getToken } from "../services/UsersServices.js";

const API_URL = import.meta.env.VITE_API_URL;

export default function useUpdateData(url, setFeedBack) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const updateData = useCallback(
    async (id, updates, feedBack = {}) => {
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

        const data = await response.json().catch(() => null);

        if (!response.ok || data?.success === false) {
          throw new Error(
            data?.message ||
              data?.error ||
              `Failed to update: ${response.status}`
          );
        }

        setFeedBack?.({
          message: feedBack.success,
          status: "success",
        });

        return data;
      } catch (err) {
        setError(err.message);

        setFeedBack?.({
          message: feedBack.error || err.message,
          status: "error",
        });

        throw err;
      } finally {
        setIsUpdating(false);
        setLoading(false);
      }
    },
    [url, setFeedBack]
  );

  return {
    updateData,
    isUpdating,
    error,
    loading,
  };
}