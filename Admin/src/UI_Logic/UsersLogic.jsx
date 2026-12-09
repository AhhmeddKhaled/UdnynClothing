import { useCallback, useEffect, useMemo, useState } from "react";
import { authFetch } from "../services/UsersServices.js";
import { useFetchData } from "../Hooks/useFetchData.jsx";
import useDeleteItem from "../Hooks/useDeleteItem.jsx";
import useAddItem from "../Hooks/useAddData.jsx";
import useFormLogic from "./FormLogic.jsx";

export function useUsersLogic() {

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: 0,
    role: ""
  });

  const {
    data,
    setData: setUsers,
    loading,
    setLoading,
    error: fetchError,
    setError: setFetchError,
    load
  } = useFetchData("/api/users", { initialData: [], enabled: true });

  const {
    deleteItem: deletUser,
    isDeleting,
    error: deletError,
  } = useDeleteItem("/api/users/")

  const {
    error: addingError,
    setError: setAddingError,
    loading: isAdding,
    setLoading: setAddingLoading,
    addItem
  } = useAddItem("/api/users/");

  const {
    showPassword,
    handleShowPassword
  } = useFormLogic();

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e, setOpenFly) => {
    e.preventDefault();

    setAddingError("");

    try {
      const response = await addItem(userForm);
      await load();

      setOpenFly(false);

    } catch (err) {
      console.error(err);
    }
  };

  const users = Array.isArray(data.users) ? data.users : [];

  const allUser = users;

  return {
    allUser,
    setUsers,
    loading,
    fetchError,
    load,

    addItem,
    isAdding,
    setAddingLoading,
    addingError,
    setAddingError,

    deletUser,
    isDeleting,
    deletError,

    userForm,
    setUserForm,

    showPassword,
    handleShowPassword,
    handleSubmit
  };
}