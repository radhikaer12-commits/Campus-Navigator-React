import { useNavigate } from "react-router-dom";
import { getRegistrationStatus, isRegistrationClosingSoon } from "../utils/eventUtils";

function formatTime(time) {
    if (!time) return "";
    const [hour, minute] = time.split(":");
    const period = Number(hour) >= 12 ? "PM" : "AM";
    return `${Number(hour) % 12 || 12}:${minute} ${period}`;
}

export default function EventCard({ event, registered }) {
    const navigate = useNavigate();
    const date = new Date(event.date + "T00:00:00");
    const capacity = event.maxRegistrations ?? event.registrationCapacity;
    const registration = getRegistrationStatus(event);
    const status = registered ? "registered" : registration.status;

    function register() {
        sessionStorage.setItem("pendingEventRegistration", String(event.id));
        navigate("/events/registeringuser", { state: { event } });
    }

    return (
        <article className="event-card">
            <div className="event-card-heading">
                <div>
                    <div className="event-card-top">
                        <span className="event-category" data-category={event.category}>{event.category}</span>
                        <span className="event-subcategory">{event.subcategory}</span>
                    </div>
                    <h3>{event.name}</h3>
                </div>
                <time className="event-date-tile" dateTime={event.date} aria-hidden="true">
                    {date.toLocaleDateString("en-IN", { month: "short" })}
                    <strong>{date.getDate()}</strong>
                </time>
            </div>

            {status === "open" && isRegistrationClosingSoon(event) && (
                <span className="registration-closing-soon">Registrations closing soon!</span>
            )}
            <p className="event-description">{event.description}</p>

            <div className="event-details">
                <p>
                    <i className="fa-regular fa-calendar" aria-hidden="true"></i>
                    <span>{date.toLocaleDateString("en-IN", { dateStyle: "full" })}</span>
                </p>
                <p>
                    <i className="fa-regular fa-clock" aria-hidden="true"></i>
                    <span>{formatTime(event.startTime)}{event.endTime && " - " + formatTime(event.endTime)}</span>
                </p>
                <p><i className="fa-solid fa-location-dot" aria-hidden="true"></i><span>{event.location}</span></p>
                <p><i className="fa-solid fa-user-group" aria-hidden="true"></i><span>{event.organizer}</span></p>
            </div>

            {event.requiresRegistration && (
                <p className="event-capacity">
                    Registrations <strong>{event.totalRegistrations || 0}{capacity != null && " / " + capacity}</strong>
                </p>
            )}
            <p className={`registration-status ${status}`}>
                {registered ? "You have already registered" : registration.message}
            </p>

            {status === "open" && (
                <button className="register-btn" onClick={register}>Register Now</button>
            )}
        </article>
    );
}
