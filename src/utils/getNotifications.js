
import { getCurrentDateTime } from "./dateTime";
import { getProfileStorageKey } from "./profileStorage";
import { apiUrl } from "./api";

function notifyChanged() {
    window.dispatchEvent(new Event("campus-notifications-updated"));
}

export function getNotifications(user) {
    return JSON.parse(
        localStorage.getItem(getProfileStorageKey("campus-notifications", user)) || "[]"
    );
}

export function getNotificationCount(user) {
    return getNotifications(user).filter(
        notification => !notification.read
    ).length;
}

export function saveNotification(message, user, action = null) {
    if (!message) return;

    const storageKey = getProfileStorageKey("campus-notifications", user);
    const notifications = getNotifications(user);

    const notification = {
        id: `${Date.now()}-${Math.random()}`,
        message,
        dateTime: getCurrentDateTime(),
        read: false,
        ...(action ? { action } : {})
    };

    notifications.unshift(notification);

    localStorage.setItem(
        storageKey,
        JSON.stringify(notifications.slice(0, 50))
    );

    fetch(apiUrl("notifications"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            ...notification,
            sourceId: notification.id,
            userId: user?.id || user?.email || "guest",
            userRole: user?.role || "guest"
        })
    }).catch(() => {
        // The notification remains available in localStorage if the server is offline.
    });

    notifyChanged();
}

export function clearNotifications(user) {
    localStorage.removeItem(getProfileStorageKey("campus-notifications", user));
    notifyChanged();
}
