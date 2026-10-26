
import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import "./CampusLegend.css";

function CampusLegend() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

<<<<<<< HEAD
=======
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

>>>>>>> e7565e8ba63ce2e64db173b96ec79d159e18c190
  const location = useLocation();
  const feedbackRef = useRef(null);

  const isFeedbackRoute =
    location.pathname === "/campuslegend/feedback";

  const legendItems = [
    {
      title: "Academic",
      description: "Classrooms, lecture halls and labs",
      info: "Academic areas include classrooms, lecture halls, laboratories and other learning spaces."
    },
    {
      title: "Administration",
      description: "Offices and administrative buildings",
      info: "Administration buildings contain university offices and services for students and staff."
    },
    {
      title: "Food",
      description: "Cafeterias and food areas",
      info: "Food areas include cafeterias, canteens and places where students can have meals and snacks."
    },
    {
      title: "Hostels",
      description: "Student accommodation",
      info: "Hostels provide accommodation and residential facilities for students."
    },
    {
      title: "Parking",
      description: "Parking and vehicle areas",
      info: "Parking areas are designated spaces for students, faculty and visitors to park their vehicles."
    },
    {
      title: "Emergency",
      description: "Medical and emergency facilities",
      info: "Emergency facilities help students and staff access medical assistance and other emergency services."
    },
    {
      title: "Outdoor",
      description: "Grounds and open spaces",
      info: "Outdoor areas include gardens, lawns, grounds and open spaces around the campus."
    },
    {
      title: "Landmark",
      description: "Important campus locations",
      info: "Landmarks are easily recognizable places that help students and visitors navigate the campus."
    }
  ];

  useEffect(() => {
    if (isFeedbackRoute && feedbackRef.current) {
      feedbackRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }, [isFeedbackRoute]);

  function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setFeedbackSubmitted(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("All fields are required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (message.trim().length < 5) {
      setError("Feedback must contain at least 5 characters.");
      return;
    }

    const feedback = {
      name: name.trim(),
      email: email.trim(),
      message: message.trim()
    };

    console.log("Campus Feedback:", feedback);

    setFeedbackSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <div className="campus-legend">
      <div className="legend-header">
        <h2>Campus Legend</h2>
        <p>Explore the different places around the campus.</p>
      </div>

      <div className="legend-grid">
        {legendItems.map((item) => (
          <button
            type="button"
            className="legend-item"
            key={item.title}
            onClick={() => setSelectedCategory(item)}
          >
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </button>
        ))}
      </div>

      {selectedCategory && (
        <div className="legend-details">
          <h3>{selectedCategory.title}</h3>
          <p>{selectedCategory.info}</p>

          <button
            type="button"
            className="legend-back-btn"
            onClick={() => setSelectedCategory(null)}
          >
            Back to Categories
          </button>
        </div>
      )}

      <div
        ref={feedbackRef}
        id="campuslegend-feedback"
        className={`legend-feedback ${isFeedbackRoute ? "feedback-highlight" : ""
          }`}
      >
        <h3>Missing a Location?</h3>
        <p>
          Tell us about a missing location or share your feedback
          to help improve the campus map.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="feedback-name">Name</label>
          <input
            type="text"
            id="feedback-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />

          <label htmlFor="feedback-email">Email</label>
          <input
            type="text"
            id="feedback-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />

          <label htmlFor="feedback-message">
            Missing Location / Feedback
          </label>
          <textarea
            id="feedback-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter the location name or your feedback"
            rows="4"
          />

          {error && (
            <p className="feedback-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="feedback-submit">
            Submit Feedback
          </button>

          {feedbackSubmitted && (
            <p className="feedback-success" role="status">
              Thank you! Your feedback has been noted.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default CampusLegend;
