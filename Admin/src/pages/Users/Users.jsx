import "./Users.css";
import { useOutletContext } from "react-router-dom";

import ContentHeader from "../../Components/ContentHeader/ContentHeader.jsx";
import LoadingSpinner from "../../Components/LoadingSpinner/LoadingSpinner";

import { useUsersLogic } from "../../UI_Logic/UsersLogic.jsx";
import Table from "../../Components/Table/Table.jsx";
import Button from "../../Components/Button/Button";

import { USERS_TABLE_DATA } from "../../services/UsersServices.js";


export default function Users() {
  const { theme, user } = useOutletContext() ?? {
    theme: "light",
    user: null,
  };

  const {
    users,
    allUser,
    loading,
    error,
    load,
    deletUser
  } = useUsersLogic();

    const actions = [
      {
        element: () => (
          <Button
            variant="details"
            // disabled={Boolean(isDeleting)}
          ></Button>
        ),
      },
      {
        element: (user) => (
          <Button
            variant="delete"
            onClick={() => {
              console.log(user);
              
              deletUser(user?._id);
            }}
            disabled={loading}
          />
        ),
      },
    ];
  

  // const actions = [
  //   {
  //     element: (users) => (
  //       <Button
  //         variant="details"
  //         disabled={loading}
  //         onClick={() => setSelectedOrder(order)}
  //       ></Button>
  //     ),
  //   },
  //   {
  //     element: (users) => (
  //       <Button
  //         variant="delete"
  //         onClick={() => deleteOrder(order)}
  //         disabled={Boolean(deletingOrderId)}
  //         // loading={deletingOrderId === orderId}
  //         aria-label={`Delete order ${order.orderNumber || ""}`}
  //       ></Button>
  //     ),
  //   },
  // ];

  // (filteredUsers);
  
  if(loading) return <LoadingSpinner />
  
  return (
    <section className="users" data-theme={theme}>
      <ContentHeader
        title="Users"
        subTitle="Manage registered accounts and their access"
        user={user}
        action={
          <Button>
            add user
          </Button>
        }
      />

      <Table tableHeader={USERS_TABLE_DATA} tableBody={allUser} actions={actions} />

    </section>
  );
}