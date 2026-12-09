import styles from "./Users.module.css";
import { useOutletContext } from "react-router-dom";

import ContentHeader from "../../Components/ContentHeader/ContentHeader.jsx";
import LoadingSpinner from "../../Components/LoadingSpinner/LoadingSpinner";

import { useUsersLogic } from "../../UI_Logic/UsersLogic.jsx";
import Table from "../../Components/Table/Table.jsx";
import Button from "../../Components/Button/Button";
import FlyContainer from "../../Components/FlyContainer/FlyContainer";

import { USERS_TABLE_DATA, ROLES_LIST } from "../../services/UsersServices.js";
import { FieldInputGroup, Form, FieldSelectGroup } from "../../Components/Form/Form";
import { useRef, useState } from "react";


export default function Users() {
  const [openFly, setOpenFly] = useState(false);

  const { theme, user } = useOutletContext() ?? {
    theme: "light",
    user: null,
  };

  const {
    allUser,
    setUsers,
    loading,
    fetchError,
    load,

    addItem: addUser,
    isAdding,
    addingError,

    deletUser,
    isDeleting,
    deletError,
    setAddingError,
    setAddingLoading,

    userForm,
    setUserForm,

    showPassword,
    handleShowPassword,
    handleSubmit
  } = useUsersLogic();


  const actions = [
    {
      element: () => (
        <Button
          variant="details"
          disabled={Boolean(isDeleting)}
        ></Button>
      ),
    },
    {
      element: (us) => (
        <Button
          variant="delete"
          onClick={async () => {
            try {
              await deletUser(us?._id);

              setUsers((current) => ({
                ...current,
                users: current.users.filter(user => user._id !== us._id)
              }));
            } catch (err) {
              console.error(err);
            }
          }}
          disabled={isDeleting}
        />
      ),
    }
  ];



  if (loading) return <LoadingSpinner />

  return (
    <section className={styles.users} data-theme={theme}>
      <ContentHeader
        title="Users"
        subTitle="Manage registered accounts and their access"
        user={user}
        action={
          <Button
            onClick={() => setOpenFly(true)}
          >
            add user
          </Button>
        }
      />

      {openFly &&
        <FlyContainer setOpenFly={setOpenFly}>
          <Form classess={styles.userForm} openClosed onSubmit={(e) => handleSubmit(e, setOpenFly)}>
            <FieldInputGroup
              label={{
                name: "name"
              }}

              inputOptions={{
                id: "name",
                type: "text",
                required: true,
                disabled: isAdding,
                value: userForm.name,
                onChange: (e) => {
                  setUserForm((user) => ({
                    ...user,
                    name: e.target.value
                  })
                  )
                }

              }}
            />

            <FieldInputGroup
              label={{
                name: "email"
              }}

              inputOptions={{
                id: "email",
                type: "email",
                required: true,
                disabled: isAdding,
                value: userForm.email,
                onChange: (e) => {
                  setUserForm((user) => ({
                    ...user,
                    email: e.target.value
                  })
                  )
                }

              }}
            />

            <FieldInputGroup
              label={{
                name: "password"
              }}

              inputOptions={{
                id: "password",
                type: "password",
                required: true,
                disabled: isAdding,
                value: userForm.password,
                onChange: (e) => {
                  setUserForm((user) => ({
                    ...user,
                    password: e.target.value
                  })
                  )
                }

              }}
              showPassword={showPassword}
              handleShowPassword={handleShowPassword}
            />

            <FieldSelectGroup
              label={{
                name: "role"
              }}

              selectOptions={{
                id: "role",
                required: true,
                disabled: isAdding,
                value: userForm.role,
                selectList: ROLES_LIST,
                startValue: "Select Role",
                onChange: (e) => {
                  setUserForm((user) => ({
                    ...user,
                    role: e.target.value
                  })
                  )
                }

              }}
            />

            <Button type="submit" disabled={isAdding}>
              add user
            </Button>
          </Form>
        </FlyContainer>
      }

      <Table classess={styles.userTable} tableHeader={USERS_TABLE_DATA} tableBody={allUser} actions={actions} />

    </section>
  );
}