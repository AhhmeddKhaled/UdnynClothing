import { useState } from "react";
import { getToken } from "../services/UsersServices";

const API_URL = import.meta.env.VITE_API_URL;

export default function useAddItem(url) {
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);


    const addItem = async (item) => {

        try {
            const token = getToken();
            setError(null)
            setLoading(true);

            console.log("Data being sent:", item);
            console.log("JSON payload:", JSON.stringify(item));
            const response = await fetch(`${API_URL}${url}`, {
                method: "POST",
                headers: {
                    "Content-type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(item)
            })

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);

                console.log(errorData);

                throw new Error(
                    errorData?.message || errorData?.error || `Faild To Add ${response.status}`
                )
            }

            const data = await response.json();

            return data;
        } catch (err) {
            setError(err);
            throw err
        } finally {
            setLoading(false)
        }
    }

    return {
        error,
        setError,
        loading,
        setLoading,
        addItem
    }
}