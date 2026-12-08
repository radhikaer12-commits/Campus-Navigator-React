
import { getCurrentDateTime } from "./dateTime";
import { getProfileStorageKey } from "./profileStorage";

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

export function saveNotification(message, user) {
    if (!message) return;

    const storageKey = getProfileStorageKey("campus-notifications", user);
    const notifications = getNotifications(user);

    notifications.unshift({
        id: `${Date.now()}-${Math.random()}`,
        message,
        dateTime: getCurrentDateTime(),
        read: false
    });

    localStorage.setItem(
        storageKey,
        JSON.stringify(notifications.slice(0, 50))
    );
    notifyChanged();
}

export function clearNotifications(user) {
    localStorage.removeItem(getProfileStorageKey("campus-notifications", user));
    notifyChanged();
}
