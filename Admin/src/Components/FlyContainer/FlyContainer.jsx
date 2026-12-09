import { useState } from "react";
import styles from "./FlyContainer.module.css";
import { IoClose } from "react-icons/io5";

export default function FlyContainer({ children, setOpenFly }) {

    return (
            <section className={styles.flyContainer}>
                <span className={styles.closeFly} onClick={() => setOpenFly(false)}>
                    <IoClose size={24}/>
                </span>
            {children}
            </section>
    )

}