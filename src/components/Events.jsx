
import { useEffect, useMemo, useState } from "react";
import "./Events.css";

const EVENTS_API = "http://localhost:3002/events";
const REGISTRATIONS_API = "http://localhost:3002/registrations";

function getRegistrationStatus(event) {
    if (!event.requiresRegistration) {
        return {
            status: "not-required",
            message: "No registration required"
        };
    }

    const now = new Date();
    const opensAt = new Date(event.registrationOpenAt);
    const closesAt = new Date(event.registrationCloseAt);

    if (now < opensAt) {
        return {
            status: "upcoming",
            message: "Registrations opening soon"
        };
    }

    if (now > closesAt) {
        return {
            status: "closed",
            message: "Uh oh! Registrations have closed."
        };
    }

    if (
        event.registrationCapacity !== null &&
        event.totalRegistrations >= event.registrationCapacity
    ) {
        return {
            status: "full",
            message: "All registration slots are filled."
        };
    }

    return {
        status: "open",
        message: "Registrations are open!"
    };
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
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

export default function Events() {

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("date");

    const [selectedEvent, setSelectedEvent] = useState(null);

    const [studentName, setStudentName] = useState("");
    const [studentEmail, setStudentEmail] = useState("");

    const [registering, setRegistering] = useState(false);
    const [registrationMessage, setRegistrationMessage] = useState("");

    // Fetch events
    useEffect(() => {

        const fetchEvents = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(EVENTS_API);

                if (!response.ok) {
                    throw new Error("Unable to fetch events.");
                }

                const data = await response.json();
                setEvents(data);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();

    }, []);

    // Get unique categories
    const categories = useMemo(() => {
        return [
            "All",
            ...new Set(events.map(event => event.category))
        ];
    }, [events]);

    // Search, filter and sort events
    const filteredEvents = useMemo(() => {

        let result = [...events];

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

        if (sortBy === "date") {
            result.sort(
                (a, b) => new Date(a.date) - new Date(b.date)
            );
        } else if (sortBy === "name") {
            result.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === "popular") {
            result.sort(
                (a, b) => b.totalRegistrations - a.totalRegistrations
            );
        }

        return result;

    }, [events, selectedCategory, searchQuery, sortBy]);

    // Open registration form
    const handleRegisterClick = (event) => {
        setSelectedEvent(event);
        setStudentName("");
        setStudentEmail("");
        setRegistrationMessage("");
    };

    // Submit registration
    const handleRegistration = async (e) => {
        e.preventDefault();

        if (!selectedEvent) return;

        const currentStatus = getRegistrationStatus(selectedEvent);

        if (currentStatus.status !== "open") {
            setRegistrationMessage(
                currentStatus.message
            );
            return;
        }

        try {
            setRegistering(true);
            setRegistrationMessage("");

            // Check for duplicate registration
            const existingResponse = await fetch(
                `${REGISTRATIONS_API}?eventId=${selectedEvent.id}&studentEmail=${encodeURIComponent(studentEmail)}`
            );

            if (!existingResponse.ok) {
                throw new Error("Could not verify existing registration.");
            }

            const existingRegistrations = await existingResponse.json();

            if (existingRegistrations.length > 0) {
                setRegistrationMessage(
                    "You have already registered for this event."
                );
                return;
            }

            // Save registration
            const response = await fetch(REGISTRATIONS_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    eventId: selectedEvent.id,
                    eventName: selectedEvent.name,
                    studentName,
                    studentEmail,
                    registeredAt: new Date().toISOString()
                })
            });

            if (!response.ok) {
                throw new Error("Registration failed.");
            }

            // Update total registration count
            const updatedCount = selectedEvent.totalRegistrations + 1;

            const updateResponse = await fetch(
                `${EVENTS_API}/${selectedEvent.id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        totalRegistrations: updatedCount
                    })
                }
            );

            if (!updateResponse.ok) {
                throw new Error("Registration saved, but count update failed.");
            }

            // Update frontend state
            setEvents(prev =>
                prev.map(event =>
                    event.id === selectedEvent.id
                        ? {
                            ...event,
                            totalRegistrations: updatedCount
                        }
                        : event
                )
            );

            setSelectedEvent(prev => ({
                ...prev,
                totalRegistrations: updatedCount
            }));

            setRegistrationMessage(
                "You're registered! See you at the event."
            );

        } catch (err) {
            setRegistrationMessage(err.message);
        } finally {
            setRegistering(false);
        }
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
                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    return (

        <main className="events-page">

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

                <div className="events-header-icon">
                    <i className="fa-solid fa-calendar-days"></i>
                </div>

            </header>


            {/* SEARCH AND FILTERS */}

            <section className="events-controls">

                <div className="events-search">
                    <i className="fa-solid fa-magnifying-glass"></i>

                    <input
                        type="text"
                        placeholder="Search events, organizers, locations..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="events-filter-row">

                    <div className="event-categories">
                        {categories.map(category => (
                            <button
                                key={category}
                                className={
                                    selectedCategory === category
                                        ? "selected"
                                        : ""
                                }
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value)}
                    >
                        <option value="date">Sort by Date</option>
                        <option value="name">Sort by Name</option>
                        <option value="popular">Most Popular</option>
                    </select>

                </div>

            </section>

            {/* EVENTS LIST */}

            <section className="events-list-section">

                <div className="events-list-heading">
                    <h2>Explore Events</h2>
                    <span>{filteredEvents.length} events found</span>
                </div>

                {filteredEvents.length === 0 ? (

                    <div className="no-events">
                        <i className="fa-regular fa-calendar-xmark"></i>
                        <h3>No events found</h3>
                        <p>Try changing your search or category filter.</p>
                    </div>

                ) : (

                    <div className="events-grid">

                        {filteredEvents.map(event => {

                            const registration = getRegistrationStatus(event);

                            return (

                                <article
                                    className="event-card"
                                    key={event.id}
                                >

                                    <div className="event-card-top">

                                        <span className="event-category">
                                            {event.category}
                                        </span>

                                        <span className="event-subcategory">
                                            {event.subcategory}
                                        </span>

                                    </div>

                                    <h3>{event.name}</h3>

                                    <p className="event-description">
                                        {event.description}
                                    </p>

                                    <div className="event-details">

                                        <p>
                                            <i className="fa-regular fa-calendar"></i>
                                            <span>
                                                {event.day}, {formatDate(event.date)}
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

                                            <div>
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

                                    <div className={`registration-status ${registration.status}`}>
                                        {registration.message}
                                    </div>

                                    {registration.status === "open" ?(
                                        <button
                                            className="register-btn"
                                            onClick={() => handleRegisterClick(event)}
                                        >
                                            Register Now
                                            <i className="fa-solid fa-arrow-right"></i>
                                        </button>
                                    ) : (
                                        <div>
                                            <button>Remind Me</button>
                                        </div>
                                    )}

                                </article>

                            );

                        })}

                    </div>

                )}

            </section>

            {/* REGISTRATION MODAL */}

            {selectedEvent && (

                <div
                    className="registration-overlay"
                    onClick={() => setSelectedEvent(null)}
                >

                    <div
                        className="registration-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <button
                            className="close-registration"
                            onClick={() => setSelectedEvent(null)}
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>

                        <span className="events-eyebrow">
                            EVENT REGISTRATION
                        </span>

                        <h2>{selectedEvent.name}</h2>

                        <p>
                            {selectedEvent.day}, {formatDate(selectedEvent.date)}
                        </p>

                        <form onSubmit={handleRegistration}>

                            <label>
                                Student Name

                                <input
                                    type="text"
                                    value={studentName}
                                    onChange={e => setStudentName(e.target.value)}
                                    placeholder="Enter your name"
                                    required
                                />
                            </label>

                            <label>
                                College Email

                                <input
                                    type="email"
                                    value={studentEmail}
                                    onChange={e => setStudentEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                />
                            </label>

                            {registrationMessage && (
                                <p className="registration-message">
                                    {registrationMessage}
                                </p>
                            )}

                            {registrationMessage.startsWith("You're registered!") ? (
                                <button
                                    type="button"
                                    onClick={() => setSelectedEvent(null)}
                                >
                                    Done
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={registering}
                                >
                                    {registering
                                        ? "Registering..."
                                        : "Confirm Registration"}
                                </button>
                            )}

                        </form>

                    </div>

                </div>

            )}

        </main>
    );
}

