
import { useEffect, useState } from "react";
import "./userfeedback.css";

function Userfeedback() {
    const [feedbacks, setFeedbacks] = useState([]);

    async function loadFeedbacks() {
        try {
            const response = await fetch("https://campus-navigator-react-production.up.railway.app/feedbacks");
            if (!response.ok) throw new Error("Feedback request failed");
            const savedFeedbacks = await response.json();
            setFeedbacks(Array.isArray(savedFeedbacks) ? savedFeedbacks : []);
        } catch (error) {
            try {
                const savedFeedbacks = JSON.parse(
                    localStorage.getItem("user-feedbacks") || "[]"
                );
                setFeedbacks(Array.isArray(savedFeedbacks) ? savedFeedbacks : []);
            } catch {
                setFeedbacks([]);
            }
        }
    }

    useEffect(() => {
        loadFeedbacks();

        // Update when feedback is submitted in the same tab
        window.addEventListener("feedbackUpdated", loadFeedbacks);

        // Update when localStorage changes in another tab
        window.addEventListener("storage", loadFeedbacks);

        return () => {
            window.removeEventListener("feedbackUpdated", loadFeedbacks);
            window.removeEventListener("storage", loadFeedbacks);
        };
    }, []);

    async function handleDelete(id) {
        try {
            const response = await fetch(
                `https://campus-navigator-react-production.up.railway.app/feedbacks/${encodeURIComponent(id)}`,
                { method: "DELETE" }
            );
            if (!response.ok) throw new Error("Could not delete feedback");
        } catch {
            return;
        }

        const updatedFeedbacks = feedbacks.filter(
            (feedback) => feedback.id !== id
        );

        localStorage.setItem(
            "user-feedbacks",
            JSON.stringify(updatedFeedbacks)
        );

        setFeedbacks(updatedFeedbacks);
    }

    return (
        <div className="user-feedback-page">

            <div className="user-feedback-header">
                <div>
                    <h2>User Feedbacks</h2>
                    <p>View feedback submitted by Campus Navigator users.</p>
                </div>

                <div className="feedback-count">
                    Total Feedbacks: {feedbacks.length}
                </div>
            </div>

            {feedbacks.length === 0 ? (
                <div className="no-feedback">
                    <h3>No Feedback Available</h3>
                    <p>Submitted user feedback will appear here.</p>
                </div>
            ) : (
                <div className="feedback-list">

                    {feedbacks.slice().reverse().map((feedback) => (
                        <div className="admin-feedback-card" key={feedback.id}>

                            <div className="admin-feedback-top">
                                <div>
                                    <h3>{feedback.subject}</h3>
                                    <span className="feedback-category">
                                        {feedback.category}
                                    </span>
                                </div>

                                <button
                                    className="delete-feedback-btn"
                                    onClick={() => handleDelete(feedback.id)}
                                    type="button"
                                >
                                    Delete
                                </button>
                            </div>

                            <div className="admin-feedback-details">
                                <p>
                                    <strong>Name:</strong> {feedback.name}
                                </p>

                                <p>
                                    <strong>Email:</strong> {feedback.email}
                                </p>

                                <p>
                                    <strong>Date:</strong> {feedback.date}
                                </p>

                                <p>
                                    <strong>App Rating:</strong>{" "}
                                    <span className="admin-rating">
                                        {Array.from({ length: 5 }, (_, index) => (
                                            <i
                                                key={index}
                                                className={`fa-${index < (feedback.rating || 0) ? "solid" : "regular"} fa-star`}
                                                aria-hidden="true"
                                            ></i>
                                        ))}
                                    </span>
                                    {" "}
                                    ({feedback.rating || 0}/5)
                                </p>
                            </div>

                            <div className="admin-feedback-message">
                                <strong>Message:</strong>
                                <p>{feedback.message}</p>
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Userfeedback;
