import { useState } from "react";
import { getToken } from "../services/UsersServices";
import { getFeedback } from "../utils/feedbackUtils";

const API_URL = import.meta.env.VITE_API_URL;

export default function useAddItem(url, setFeedBack, t) {
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const addItem = async (item, messages = {}) => {
        try {
            const token = getToken();

            setError(null);
            setLoading(true);

            const response = await fetch(`${API_URL}${url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(item),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok || data?.success === false) {
                const err = new Error(
                    data?.message || data?.error || "Failed to add item"
                );

                err.status = response.status;
                err.data = data;

                throw err;
            }

            // Success Feedback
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
            setLoading(false);
        }
    };

    return {
        error,
        setError,
        loading,
        setLoading,
        addItem,
    };
}