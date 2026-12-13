import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { apiUrl } from "../utils/api";
import { getCampusDateString, getRegistrationStatus } from "../utils/eventUtils";
import "./Events.css";

const EVENTS_API = apiUrl("events");
const REGISTRATIONS_API = apiUrl("registrations");
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WIDE_CALENDAR = "(min-width: 54rem)";

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function parseCampusDate(value) {
    return new Date(`${value}T00:00:00`);
}

function buildCalendarDays(monthDate) {
    const first = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
    const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;

    return Array.from({ length: cellCount }, (_, index) => {
        const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), index - mondayOffset + 1);
        return { date, key: dateKey(date), currentMonth: date.getMonth() === monthDate.getMonth() };
    });
}

function formatMonth(date) {
    return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function formatDate(value) {
    return new Date(`${value}T00:00:00+05:30`).toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
}

function eventTime(event) {
    if (!event.startTime) return "Time not specified";
    return event.endTime ? `${event.startTime} – ${event.endTime}` : event.startTime;
}

export default function EventsCalendar() {
    const navigate = useNavigate();
    const { User } = useAuth();
    const userEmail = User?.email?.trim().toLowerCase() || "";
    const todayKey = getCampusDateString();
    const [monthDate, setMonthDate] = useState(() => parseCampusDate(todayKey));
    const [selectedDate, setSelectedDate] = useState(todayKey);
    const [wideLayout, setWideLayout] = useState(() => window.matchMedia?.(WIDE_CALENDAR).matches ?? true);
    const detailsDialog = useRef(null);
    const [events, setEvents] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        const screen = window.matchMedia?.(WIDE_CALENDAR);
        if (!screen) return;

        const changeLayout = () => setWideLayout(screen.matches);
        screen.addEventListener("change", changeLayout);
        return () => screen.removeEventListener("change", changeLayout);
    }, []);

    useEffect(() => {
        let cancelled = false;
        let loadingRequest = false;

        const loadEvents = async () => {
            if (loadingRequest) return;
            loadingRequest = true;
            try {
                const [response, registrationsResponse] = await Promise.all([
                    fetch(EVENTS_API),
                    userEmail ? fetch(REGISTRATIONS_API) : Promise.resolve(null)
                ]);
                if (!response.ok) throw new Error("Unable to load campus events.");
                const data = await response.json();
                if (!Array.isArray(data)) throw new Error("The events service returned invalid data.");
                let userRegistrations = [];
                if (registrationsResponse) {
                    if (!registrationsResponse.ok) throw new Error("Unable to load your event registrations.");
                    const allRegistrations = await registrationsResponse.json();
                    if (!Array.isArray(allRegistrations)) throw new Error("Your registrations could not be read.");
                    userRegistrations = allRegistrations.filter(registration =>
                        !registration.withdrawnAt
                        && String(registration.studentEmail || "").trim().toLowerCase() === userEmail
                    );
                }
                if (!cancelled) {
                    setEvents(data.filter(event => typeof event.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(event.date)));
                    setRegistrations(userRegistrations);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) setError(err.message || "Unable to load campus events.");
            } finally {
                loadingRequest = false;
                if (!cancelled) setLoading(false);
            }
        };

        loadEvents();
        const timer = window.setInterval(loadEvents, 60_000);
        const refreshWhenVisible = () => {
            if (document.visibilityState === "visible") loadEvents();
        };
        document.addEventListener("visibilitychange", refreshWhenVisible);

        return () => {
            cancelled = true;
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", refreshWhenVisible);
        };
    }, [retryCount, userEmail]);

    const days = useMemo(() => buildCalendarDays(monthDate), [monthDate]);
    const eventsByDate = useMemo(() => {
        const grouped = new Map();
        events.forEach(event => {
            const group = grouped.get(event.date) || [];
            group.push(event);
            grouped.set(event.date, group);
        });
        grouped.forEach(group => group.sort((a, b) => (a.startTime || "").localeCompare(b.startTime || "")));
        return grouped;
    }, [events]);
    const registeredDates = useMemo(() => {
        const registeredEventIds = new Set(registrations.map(registration => String(registration.eventId)));
        return new Set(events
            .filter(event => registeredEventIds.has(String(event.id)))
            .map(event => event.date));
    }, [events, registrations]);
    const selectedEvents = eventsByDate.get(selectedDate) || [];

    const changeMonth = amount => {
        const next = new Date(monthDate.getFullYear(), monthDate.getMonth() + amount, 1);
        setMonthDate(next);
        setSelectedDate(dateKey(next));
    };

    const goToToday = () => {
        const today = parseCampusDate(getCampusDateString());
        setMonthDate(today);
        setSelectedDate(dateKey(today));
        detailsDialog.current?.showModal();
    };

    const selectDate = day => {
        setSelectedDate(day.key);
        if (!day.currentMonth) setMonthDate(new Date(day.date.getFullYear(), day.date.getMonth(), 1));
        detailsDialog.current?.showModal();
    };

    const registerForEvent = event => {
        sessionStorage.setItem("pendingEventRegistration", String(event.id));
        navigate("/events/registeringuser", { state: { event } });
    };

    const details = (
        <CalendarDetails
            date={selectedDate}
            events={selectedEvents}
            loading={loading}
            onRegister={registerForEvent}
            onClose={wideLayout ? undefined : () => detailsDialog.current.close()}
        />
    );

    return (
        <main className={`events-page events-calendar-page${wideLayout ? " calendar-wide" : ""}`}>
            <header className="events-header calendar-page-header">
                <div>
                    <span className="events-eyebrow">CAMPUS LIFE</span>
                    <h1>Events Calendar</h1>
                    <p>Browse campus events by date.</p>
                </div>
                <Link className="calendar-back-button" to="/events">
                    <i className="fa-solid fa-arrow-left"></i> Back to Events
                </Link>
            </header>

            <section className="events-calendar" aria-label="Monthly events calendar">
                <div className="calendar-toolbar">
                    <div className="calendar-month-controls">
                        <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">
                            <i className="fa-solid fa-chevron-left"></i>
                        </button>
                        <h2 aria-live="polite">{formatMonth(monthDate)}</h2>
                        <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">
                            <i className="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                    <button className="calendar-today-button" type="button" onClick={goToToday}>Today</button>
                </div>

                <div className="calendar-weekdays" aria-hidden="true">
                    {WEEKDAYS.map(day => <span key={day}>{day}</span>)}
                </div>
                <div className="calendar-days">
                    {days.map(day => {
                        const count = eventsByDate.get(day.key)?.length || 0;
                        const hasRegistration = registeredDates.has(day.key);
                        const classes = [
                            "calendar-day",
                            day.currentMonth ? "" : "outside-month",
                            count ? "has-events" : "",
                            hasRegistration ? "has-registration" : "",
                            day.key === todayKey ? "today" : "",
                            day.key === selectedDate ? "selected" : ""
                        ].filter(Boolean).join(" ");

                        return (
                            <button
                                className={classes}
                                type="button"
                                key={day.key}
                                aria-pressed={day.key === selectedDate}
                                aria-label={`${formatDate(day.key)}${count ? `, ${count} ${count === 1 ? "event" : "events"}` : ""}${hasRegistration ? ", includes your registered event" : ""}`}
                                onClick={() => selectDate(day)}
                            >
                                <span className="calendar-day-number">{day.date.getDate()}</span>
                                {count > 0 && <span className={`calendar-event-indicator${count > 1 ? " multiple" : ""}`} aria-hidden="true">{count > 1 ? count : ""}</span>}
                            </button>
                        );
                    })}
                </div>
                <div className="calendar-legend" aria-label="Calendar color legend">
                    <span><i className="calendar-legend-marker has-events"></i>Blue: Events scheduled on this date</span>
                    <span><i className="calendar-legend-marker has-registration"></i>Orange: You are registered for an event</span>
                </div>
                {error && <p className="calendar-error" role="alert">{error} <button type="button" onClick={() => { setLoading(true); setRetryCount(count => count + 1); }}>Try again</button></p>}
            </section>

            {wideLayout ? details : (
                <dialog
                    className="calendar-sheet"
                    ref={detailsDialog}
                    aria-labelledby="calendar-selected-date"
                    onClick={event => {
                        if (event.target === event.currentTarget) detailsDialog.current.close();
                    }}
                >
                    {details}
                </dialog>
            )}
        </main>
    );
}

function CalendarDetails({ date, events, loading, onRegister, onClose }) {
    return (
        <section className="calendar-selected-events" aria-labelledby="calendar-selected-date">
            <div className="calendar-details-header">
                <div className="events-list-heading" aria-live="polite">
                    <h2 id="calendar-selected-date">{formatDate(date)}</h2>
                    <span>{events.length} {events.length === 1 ? "event" : "events"}</span>
                </div>
                {onClose && (
                    <button type="button" className="calendar-sheet-close" aria-label="Close event details" onClick={onClose}>
                        <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
                    </button>
                )}
            </div>
            <div className="calendar-event-list" key={date}>
                {loading ? <p className="calendar-empty-state">Loading events...</p> : events.length === 0 ? (
                    <p className="calendar-empty-state">
                        <i className="fa-regular fa-calendar" aria-hidden="true"></i>
                        No events scheduled for this date.
                    </p>
                ) : (
                    events.map(event => {
                        const registration = getRegistrationStatus(event);
                        return (
                            <article className="event-card calendar-event-card" key={event.id}>
                                <div className="event-card-top">
                                    <span className="event-category" data-category={event.category}>{event.category || "Campus Event"}</span>
                                    <span className={`registration-status ${registration.status}`}>{registration.message}</span>
                                </div>
                                <h3>{event.name}</h3>
                                <div className="event-details">
                                    <p><i className="fa-regular fa-clock"></i><span>{eventTime(event)}</span></p>
                                    <p><i className="fa-solid fa-location-dot"></i><span>{event.location || "Location not specified"}</span></p>
                                </div>
                                {registration.status === "open" && (
                                    <button className="register-btn" type="button" onClick={() => onRegister(event)}>
                                        Register Now <i className="fa-solid fa-arrow-right"></i>
                                    </button>
                                )}
                            </article>
                        );
                    })
                )}
            </div>
        </section>
    );
}
