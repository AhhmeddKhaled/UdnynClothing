import { useCallback, useEffect, useMemo, useState } from "react";
import { authFetch } from "../services/UsersServices.js";
import { useFetchData } from "../Hooks/useFetchData.jsx";
import useDeleteItem from "../Hooks/useDeleteItem.jsx";

export function useUsersLogic() {

  const {
    data,
    setData: setUsers,
    loading,
    setLoading,
    error,
    setError,
    load
  } = useFetchData("/api/users", { initialData: [], enabled: true });

  const {
    deleteItem: deletUser,
    isDeleting,
    error: deletError,
  } = useDeleteItem("/api/users/")

  useEffect(() => {
    load();
  }, [load]);

  const users = Array.isArray(data.users) ? data.users : [];

  const allUser = users;

  return {
    allUser,
    setUsers,
    loading,
    error,
    load,
    setLoading,
    error,
    setError,
    deletUser,
    isDeleting
  };
}