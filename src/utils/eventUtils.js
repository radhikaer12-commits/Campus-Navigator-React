
export function getRegistrationStatus(event) {

    if (!event.requiresRegistration) {
        return {
            status: "not-required",
            message: "No registration required"
        };
    }

    const now = Date.now();
    const opensAt = event.registrationOpenAt ? new Date(event.registrationOpenAt).getTime() : NaN;
    const closesAt = event.registrationCloseAt ? new Date(event.registrationCloseAt).getTime() : NaN;
    const rawCapacity = event.maxRegistrations ?? event.registrationCapacity;
    const capacity = rawCapacity === null || rawCapacity === undefined || rawCapacity === ""
        ? Infinity
        : Number(rawCapacity);
    const count = Math.max(0, Number(event.totalRegistrations) || 0);

    if (Number.isFinite(capacity) && count >= capacity) {
        return { status: "full", message: "Registrations Full" };
    }

    if (Number.isFinite(opensAt) && now < opensAt) {
        return {
            status: "upcoming",
            message: "Registrations opening soon"
        };
    }

    if (!Number.isFinite(closesAt) || now > closesAt) {
        return {
            status: "closed",
            message: "Uh oh! Registrations have closed."
        };
    }

    return {
        status: "open",
        message: "Registrations are open!"
    };
}

export function getCampusDateString(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
}

export function getCurrentTimestamp() {
    return Date.now();
}

export function isRegistrationClosingSoon(event, now = Date.now()) {
    const status = getRegistrationStatus(event).status;
    if (!event.requiresRegistration || status === "full" || status === "closed") return false;
    const closesAt = new Date(event.registrationCloseAt).getTime();
    return Number.isFinite(closesAt) && closesAt >= now && closesAt - now <= 3 * 24 * 60 * 60 * 1000;
}
