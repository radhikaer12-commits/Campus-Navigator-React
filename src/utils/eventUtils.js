
export function getRegistrationStatus(event) {

    if (!event.requiresRegistration) {
        return {
            status: "not-required",
            message: "No registration required"
        };
    }

    const now = Date.now();
    const opensAt = parseEventTimestamp(event.registrationOpenAt);
    const closesAt = parseEventTimestamp(event.registrationCloseAt);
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

export function parseEventTimestamp(value) {
    if (!value) return NaN;
    const text = String(value).trim();
    const legacyDate = text.match(/^(\d{2})-(\d{2})-(\d{4})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (legacyDate) {
        const [, day, month, year, hour, minute, second = "00"] = legacyDate;
        return Date.parse(`${year}-${month}-${day}T${hour}:${minute}:${second}+05:30`);
    }

    const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(text);
    return Date.parse(hasTimezone ? text : `${text}+05:30`);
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
    const closesAt = parseEventTimestamp(event.registrationCloseAt);
    return Number.isFinite(closesAt) && closesAt >= now && closesAt - now <= 3 * 24 * 60 * 60 * 1000;
}
