
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { getProfileStorageKey } from "../utils/profileStorage";
import { apiUrl } from "../utils/api";
import { getCampusDateString, getCurrentTimestamp, getRegistrationStatus, isRegistrationClosingSoon, parseEventTimestamp } from "../utils/eventUtils";
import "./Events.css";

const EVENTS_API = apiUrl("events");
const REGISTRATIONS_API = apiUrl("registrations");

function formatDate(date) {
    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}

function getEventStartAt(event) {
    return new Date(`${event.date}T${event.startTime || "00:00"}:00+05:30`).getTime();
}

function readReminders(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

export default function Events() {

    const { User } = useAuth();
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [registrationFilter, setRegistrationFilter] = useState("all");

    const [reminderMessage, setReminderMessage] = useState("");
    const [registrations, setRegistrations] = useState([]);
    const [registrationsLoaded, setRegistrationsLoaded] = useState(() => !User?.email);
    const [reminderConfirmation, setReminderConfirmation] = useState(null);

    const registrationEmail = User?.email || "";
    const remindersKey = getProfileStorageKey("event-reminders", User);

    useEffect(() => {
        if (!registrationEmail) return;

        let cancelled = false;
        fetch(REGISTRATIONS_API)
            .then(response => {
                if (!response.ok) throw new Error("Could not load registrations.");
                return response.json();
            })
            .then(data => {
                if (!cancelled) {
                    setRegistrations(Array.isArray(data)
                        ? data.filter(registration => !registration.withdrawnAt && String(registration.studentEmail || "").trim().toLowerCase() === registrationEmail.trim().toLowerCase())
                        : []);
                }
            })
            .catch(() => { if (!cancelled) setRegistrations([]); })
            .finally(() => { if (!cancelled) setRegistrationsLoaded(true); });

        return () => { cancelled = true; };
    }, [registrationEmail]);

    const registeredEventIds = useMemo(
        () => new Set(registrations.map(registration => String(registration.eventId))),
        [registrations]
    );

    const scheduleReminder = async (event, type) => {
        if ("Notification" in window && Notification.permission === "default") {
            try { await Notification.requestPermission(); } catch { /* In-app reminder still works. */ }
        }

        const eventStartAt = getEventStartAt(event);
        const registrationOpenAt = parseEventTimestamp(event.registrationOpenAt);
        const dueAt = type === "registration-open"
            ? registrationOpenAt
            : eventStartAt - 5 * 60 * 1000;
        const expiresAt = type === "registration-open"
            ? parseEventTimestamp(event.registrationCloseAt)
            : eventStartAt;

        if (!Number.isFinite(dueAt) || !Number.isFinite(expiresAt) || dueAt <= getCurrentTimestamp()) {
            setReminderMessage(type === "registration-open"
                ? "Registration has already opened."
                : "This event starts in less than 5 minutes or has already started.");
            return false;
        }

        const current = readReminders(remindersKey);
        const reminderId = `${event.id}:${type}`;
        if (current.some(item => item.id === reminderId)) {
            setReminderMessage("A reminder for this event is already saved or has already been sent.");
            return false;
        }
        const next = [...current];
        next.push({
            id: reminderId,
            eventId: event.id,
            eventName: event.name,
            location: event.location,
            type,
            dueAt,
            expiresAt,
            version: 2,
            triggered: false,
            expired: false
        });
        localStorage.setItem(remindersKey, JSON.stringify(next));
        setReminderMessage("");
        return true;
    };

    const handleNotifyClick = async event => {
        if (await scheduleReminder(event, "event-start")) {
            setReminderConfirmation({ event, type: "event-start" });
        }
    };

    useEffect(() => {
        if (!reminderConfirmation) return undefined;
        const closeOnEscape = event => {
            if (event.key === "Escape") setReminderConfirmation(null);
        };
        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [reminderConfirmation]);

    const handleRegistrationReminderClick = async event => {
        if (await scheduleReminder(event, "registration-open")) {
            setReminderConfirmation({ event, type: "registration-open" });
        }
    };

    // Fetch events
    useEffect(() => {

        let cancelled = false;
        const fetchEvents = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(EVENTS_API);

                if (!response.ok) {
                    throw new Error("Unable to fetch events.");
                }

                const data = await response.json();
                if (!cancelled) setEvents(Array.isArray(data) ? data : []);

            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchEvents();
        return () => { cancelled = true; };
    }, [retryCount]);

    // Get unique categories
    const categories = useMemo(() => {
        return [
            "All",
            ...new Set(events.map(event => event.category))
        ];
    }, [events]);

    // Search, filter and sort events
    const filteredEvents = useMemo(() => {

        const today = getCampusDateString();
        let result = events.filter(event => event.date >= today);

        if (registrationFilter !== "all") {
            result = result.filter(event => {
                const status = getRegistrationStatus(event).status;
                if (registrationFilter === "open") return status === "open";
                if (registrationFilter === "closed") return status === "closed";
                return registrationFilter === "not-required" && !event.requiresRegistration;
            });
        }

        if (selectedCategory !== "All") {
            result = result.filter(
                event => event.category === selectedCategory
            );
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();

            result = result.filter(event =>
                event.name.toLowerCase().includes(query) ||
                event.description.toLowerCase().includes(query) ||
                event.organizer.toLowerCase().includes(query) ||
                event.location.toLowerCase().includes(query)
            );
        }

        result.sort((a, b) => new Date(a.date) - new Date(b.date));

        return result;

    }, [events, selectedCategory, searchQuery, registrationFilter]);

    const handleRegisterClick = event => {
        sessionStorage.setItem("pendingEventRegistration", String(event.id));
        navigate("/events/registeringuser", { state: { event } });
    };

    if (loading) {
        return (
            <div className="events-loading">
                <i className="fa-solid fa-spinner fa-spin"></i>
                <p>Loading campus events...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="events-error">
                <h2>Unable to load events</h2>
                <p>{error}</p>
                <button onClick={() => setRetryCount(count => count + 1)}>
                    Try Again
                </button>
            </div>
        );
    }

    return (

        <main className="events-page events-explore">

            {/* PAGE HEADER */}

            <header className="events-header">

                <div>
                    <span className="events-eyebrow">
                        CAMPUS LIFE
                    </span>

                    <h1>Events & Activities</h1>

                    <p>
                        Discover what's happening around your campus.
                        Find events, meet people and make memories.
                    </p>
                </div>

                <button
                    className="events-calendar-button"
                    type="button"
                    onClick={() => navigate("/events/calendar")}
                >
                    <i className="fa-regular fa-calendar-days" aria-hidden="true"></i>
                    Calendar
                </button>

            </header>

            {/* SEARCH AND FILTERS */}

            <section className="events-controls">

                <div className="events-search">
                    <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>

                    <input
                        type="search"
                        aria-label="Search events, organizers, locations"
                        placeholder="Search events, organizers, locations..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="events-filter-row">
                    <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                    <select
                        aria-label="Filter by registration"
                        value={registrationFilter}
                        onChange={e => setRegistrationFilter(e.target.value)}
                    >
                        <option value="all">All Events</option>
                        <option value="open">Open Events</option>
                        <option value="closed">Closed Events</option>
                        <option value="not-required">No Registration</option>
                    </select>

                </div>

                <div className="event-categories" role="group" aria-label="Event categories">
                    {categories.map(category => (
                        <button
                            key={category}
                            aria-pressed={selectedCategory === category}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

            </section>

            {/* EVENTS LIST */}

            <section className="events-list-section">

                <div className="events-list-heading">
                    <h2>Explore Events</h2>
                    <span aria-live="polite">{filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"} found</span>
                </div>

                {filteredEvents.length === 0 ? (

                    <div className="no-events">
                        <i className="fa-regular fa-calendar-xmark"></i>
                        <h3>No events found</h3>
                        <p>Try changing your search or filters.</p>
                    </div>

                ) : (

                    <div className="events-grid">

                        {filteredEvents.map(event => {

                            const registration = getRegistrationStatus(event);
                            const eventDate = new Date(event.date + "T00:00:00");

                            return (

                                <article
                                    className="event-card"
                                    key={event.id}
                                >

                                    <div className="event-card-heading">
                                        <div>
                                            <div className="event-card-top">
                                                <span className="event-category" data-category={event.category}>
                                                    {event.category}
                                                </span>
                                                <span className="event-subcategory">{event.subcategory}</span>
                                            </div>
                                            <h3>{event.name}</h3>
                                        </div>
                                        <time className="event-date-tile" dateTime={event.date} aria-hidden="true">
                                            {eventDate.toLocaleDateString("en-IN", { month: "short" })}
                                            <strong>{eventDate.getDate()}</strong>
                                        </time>
                                    </div>

                                    {isRegistrationClosingSoon(event) && (
                                        <span className="registration-closing-soon">Registrations closing soon!</span>
                                    )}

                                    <p className="event-description">
                                        {event.description}
                                    </p>

                                    <div className="event-details">

                                        <p>
                                            <i className="fa-regular fa-calendar"></i>
                                            <span>
                                                {event.day}, {formatDate(eventDate)}
                                            </span>
                                        </p>

                                        <p>
                                            <i className="fa-regular fa-clock"></i>
                                            <span>
                                                {formatTime(event.startTime)}
                                                {" - "}
                                                {formatTime(event.endTime)}
                                            </span>
                                        </p>

                                        <p>
                                            <i className="fa-solid fa-location-dot"></i>
                                            <span>{event.location}</span>
                                        </p>

                                        <p>
                                            <i className="fa-solid fa-user-group"></i>
                                            <span>{event.organizer}</span>
                                        </p>

                                    </div>

                                    {event.requiresRegistration && (
                                        <div className="event-capacity">

                                            <div className="event-capacity-header">
                                                <span>Registrations</span>

                                                <strong>
                                                    {event.totalRegistrations}
                                                    {" / "}
                                                    {event.registrationCapacity}
                                                </strong>
                                            </div>

                                            <div className="capacity-bar">
                                                <div
                                                    style={{
                                                        width: `${
                                                            event.registrationCapacity
                                                                ? Math.min(
                                                                    100,
                                                                    event.totalRegistrations /
                                                                    event.registrationCapacity * 100
                                                                )
                                                                : 0
                                                        }%`
                                                    }}
                                                ></div>
                                            </div>

                                        </div>
                                    )}

                                    <div className={`registration-status ${registeredEventIds.has(String(event.id)) ? "registered" : registration.status}`}>
                                        {registeredEventIds.has(String(event.id))
                                            ? "You have already registered"
                                            : registration.message}
                                    </div>

                                    {registeredEventIds.has(String(event.id)) ? null : event.requiresRegistration && !registrationsLoaded ? (
                                        <div className="event-actions">
                                            <button className="remind-btn" disabled>Checking your registration...</button>
                                        </div>
                                    ) : registration.status === "open" ?(
                                        <button
                                            className="register-btn"
                                            onClick={() => handleRegisterClick(event)}
                                        >
                                            Register Now
                                            <i className="fa-solid fa-arrow-right"></i>
                                        </button>
                                    ) : registration.status === "upcoming" ? (
                                        <div className="event-actions">
                                            <button className="remind-btn" onClick={() => handleRegistrationReminderClick(event)}>
                                                Remind Me When Registration Opens
                                            </button>
                                        </div>
                                    ) : registration.status === "full" || registration.status === "closed" ? (
                                        <div className="event-actions">
                                            <button className="remind-btn" disabled>
                                                {registration.status === "full" ? "Registrations Full" : "Registration Closed"}
                                            </button>
                                        </div>
                                    ) : registration.status === "not-required" ? (
                                        <div className="event-actions">
                                            <button className="remind-btn" onClick={() => handleNotifyClick(event)}>
                                                Notify Me
                                            </button>
                                        </div>
                                    ) : null}

                                </article>

                            );

                        })}

                    </div>

                )}

            </section>

            {reminderMessage && (
                <p className="reminder-message" role="status">{reminderMessage}</p>
            )}

            {reminderConfirmation && (
                <div
                    className="registration-overlay"
                    onClick={() => setReminderConfirmation(null)}
                >
                    <div
                        className="registration-modal reminder-confirmation-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="reminder-confirmation-title"
                            onClick={event => event.stopPropagation()}
                    >
                        <button
                            className="close-registration"
                            aria-label="Close reminder confirmation"
                            onClick={() => setReminderConfirmation(null)}
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                        <i className="fa-regular fa-bell reminder-confirmation-icon"></i>
                        <h2 id="reminder-confirmation-title">Reminder set</h2>
                        <p>
                            {reminderConfirmation.type === "registration-open"
                                ? `You will be notified when registration opens for ${reminderConfirmation.event.name}.`
                                : `You will be notified 5 minutes before ${reminderConfirmation.event.name} starts.`}
                        </p>
                        <button type="button" onClick={() => setReminderConfirmation(null)}>Got it</button>
                    </div>
                </div>
            )}

        </main>
    );
}

