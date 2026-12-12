
import { useState } from "react";
import "./FeedbackForm.css";

function FeedbackForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [category, setCategory] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [rating, setRating] = useState(0);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
            !name.trim() ||
            !email.trim() ||
            !category ||
            !subject.trim() ||
            !message.trim()
        ) {
            setError("Please fill all the fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        if (message.trim().length < 5) {
            setError("Message must contain at least 5 characters.");
            return;
        }

        if (rating === 0) {
            setError("Please rate our app.");
            return;
        }

        const feedback = {
            id: Date.now(),
            name: name.trim(),
            email: email.trim(),
            category,
            subject: subject.trim(),
            message: message.trim(),
            rating,
            date: new Date().toLocaleString()
        };

        try {
            const response = await fetch("https://campus-navigator-react-production.up.railway.app/feedbacks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(feedback)
            });

            if (!response.ok) {
                throw new Error("Could not save feedback to the database.");
            }

            const savedFeedback = JSON.parse(
                localStorage.getItem("user-feedbacks") || "[]"
            );

            const feedbackList = Array.isArray(savedFeedback)
                ? savedFeedback
                : [];

            feedbackList.push(feedback);

            localStorage.setItem(
                "user-feedbacks",
                JSON.stringify(feedbackList)
            );

            // Update Admin page immediately
            window.dispatchEvent(new Event("feedbackUpdated"));

            setSuccess("Thank you! Your feedback has been submitted.");

            setName("");
            setEmail("");
            setCategory("");
            setSubject("");
            setMessage("");
            setRating(0);

        } catch (error) {
            setError("Unable to submit feedback. Please try again.");
        }
    }

    return (
        <div className="feedback-page">
            <div className="feedback-container">

                <div className="feedback-heading">
                    <h2>Share Your Feedback</h2>
                    <p>
                        Help us improve Campus Navigator by sharing
                        your experience.
                    </p>
                </div>

                <form
                    className="feedback-form"
                    onSubmit={handleSubmit}
                    noValidate
                >

                    <div className="feedback-field">
                        <label>Your Name *</label>
                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="feedback-field">
                        <label>Email Address *</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="feedback-field">
                        <label>Feedback Category *</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">Select a category</option>
                            <option value="Suggestion">Suggestion</option>
                            <option value="Bug Report">Bug Report</option>
                            <option value="Complaint">Complaint</option>
                            <option value="Missing Location">
                                Missing Location
                            </option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="feedback-field">
                        <label>Subject *</label>
                        <input
                            type="text"
                            placeholder="Enter feedback subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </div>

                    <div className="feedback-field">
                        <label>Your Message *</label>
                        <textarea
                            rows="5"
                            placeholder="Write your feedback here..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                    </div>

                    <div className="feedback-field">
                        <label>Rate Our App *</label>

                        <div className="rating-stars">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    type="button"
                                    key={star}
                                    className={
                                        star <= rating
                                            ? "star active"
                                            : "star"
                                    }
                                    onClick={() => setRating(star)}
                                    aria-label={`Rate ${star} out of 5`}
                                    aria-pressed={rating === star}
                                >
                                    <i className="fa-solid fa-star" aria-hidden="true"></i>
                                </button>
                            ))}
                        </div>

                        <p className="rating-text">
                            {rating === 0
                                ? "Select your rating"
                                : `${rating} out of 5 stars`}
                        </p>
                    </div>

                    {error && (
                        <p className="feedback-error">{error}</p>
                    )}

                    {success && (
                        <p className="feedback-success">{success}</p>
                    )}

                    <button
                        type="submit"
                        className="feedback-submit"
                    >
                        Submit Feedback
                    </button>

                </form>
            </div>
        </div>
    );
}

export default FeedbackForm;
