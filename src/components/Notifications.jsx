
import { useEffect, useState } from "react";
import {
    getNotifications,
    clearNotifications} from "../utils/getNotifications";
import { Link } from "react-router-dom";

export default function Notifications({ User }) {
    const [notifications, setNotifications] = useState(
        () => getNotifications(User)
    );

    useEffect(() => {
        const updateNotifications = () => {
            setNotifications(getNotifications(User));
        };

        updateNotifications();
        window.addEventListener(
            "campus-notifications-updated",
            updateNotifications
        );

        return () => {
            window.removeEventListener(
                "campus-notifications-updated",
                updateNotifications
            );
        };
    }, [User]);

    const handleClear = () => {
        clearNotifications(User);
        setNotifications([]);
    };

    return (
        <div id="notification-container">
            <div id="notification-header">
                <h2>Notifications from Explore U.</h2>

                <button
                    type="button"
                    onClick={handleClear}
                    title="Clear all notifications"
                    aria-label="Clear all notifications"
                    disabled={notifications.length === 0}
                >
                    <i className="fa-solid fa-trash-can"></i>
                </button>
            </div>

            <div id="notification-content">
                {notifications.length === 0 ? (
                    <p className="no-notifications">
                        <i className="fa-regular fa-bell-slash"></i>
                        <span>No notifications yet.</span>
                    </p>
                ) : (
                    notifications.map((notification) => (
                        <div
                            className="notification-item"
                            key={notification.id}
                        >
                            <div className="notification-icon">
                                <i className="fa-solid fa-bell"></i>
                            </div>

                            <div className="notification-details">
                                <p>{notification.message}</p>
                                <span>{notification.dateTime}</span>
                                {notification.action?.to && (
                                    <Link className="notification-view-link" to={notification.action.to}>
                                        {notification.action.label || "View"}
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
