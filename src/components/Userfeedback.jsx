import React from 'react'

export default function Userfeedback() {
    const feedbacks = JSON.parse(localStorage.getItem("user-feedbacks") || "[]");
    return (
        <div>
            <header className="feedback-header">
                <h4>User Feedbacks <span>{
                    feedbacks.length!==0? feedbacks.length : ""}</span></h4>
               <p>Sort by - ratings</p>
               <p>Sort by Newest first</p>
            </header>
            {feedbacks.length !== 0 ? (
                <div className="feedback-list">
                {feedbacks.map((feedback) => (
                    <div className="feedback-card" key={feedback.id}>
                        <p>{feedback.id}</p>
                        <p>{feedback.email}</p>
                        <p>{feedback.rating}</p>
                        <p>{feedback.feedback}</p>
                        <p>{feedback.date}</p>
                    </div>
                ))}
                </div>
            ) : (
                    <p>No User feedbacks Yet.</p>
        )
            }
        </div>
    )
}
