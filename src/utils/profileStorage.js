export function getProfileStorageKey(name, user) {
    const account = user
        ? `${user.role || "user"}-${user.id || user.email || user.universityId || "account"}`
        : "guest";

    return `profile-${account}-${name}`;
}
