import { getUser } from "../../services/UsersServices";
import styles from "./ToolBar.module.css";

export default function Avatar({classes}) {
    const user = getUser();

    return (
         <div className={`${styles.toolBarUserInfoAvatar} ${classes}`}>
            {user?.name.slice(0,1)}
        </div>
    )
}