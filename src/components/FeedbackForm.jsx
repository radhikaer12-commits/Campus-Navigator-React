import React from 'react'
import { useAuth } from '../Context/AuthContext';
import { useState } from 'react';

export default function FeedbackForm() {
    const { User, setUser } = useAuth();
    const [rating, setRating] = useState(0);
    const [feedback,setFeedback] = useState('');
    const handleFeedbackSubmit = () => {
        if (!User) {
            return;
        }
        const existingFeedbacks = JSON.parse(localStorage.getItem('user-feedbacks') || '[]');
        const newFeedback = {
            id: User.id,
            email: User.email,
            rating : rating,
            feedback: feedback,
            date: new Date().toISOString()
        }
        const updatedFeedbacks = [...existingFeedbacks, newFeedback];
        localStorage.setItem("user-feedbacks",JSON.stringify(updatedFeedbacks));
        alert("Thankyou for the feedback! Your Feedback has been submitted successfully :)");
    }
    return (
        <div className="feedback-page">
            <header><span>Campus Feedback - </span> Your feedback helps us improve !</header>
            {User ? (
                <main className="feedback-content">
                    <form>
                        <div><p>Rate your experience with Explore U.</p>
                            {

                                [1, 2, 3, 4, 5].map((star) => (
                                    <button key={star} type="button" onClick={() => setRating(star)}
                                        style={{ cursor: 'pointer' }}><i className={` fa-star
                                        ${star <= rating ? "fa-solid" : "fa-regular"}
                                        `}></i></button>
                                ))
                            }
                        </div>
                        <textarea placeholder="Write your thoughts about Explore U." rows={8} onChange={(e)=>setFeedback(e.target.value)}
                        ></textarea>
                    </form>
                    <button type='submit' onClick={()=>handleFeedbackSubmit()}>Submit</button>
                </main>
            ) :
                (
                    <main className="feedback-content">
                        <button><i class="fa-solid fa-arrow-left"></i></button>
                        <div><i class="fa-solid fa-face-frown"></i></div>
                        <h3>Seems like you are not logged in.</h3>
                        <p>Please <button>LogIn</button> or <button>SignUp</button> to submit a feedback!</p>
                    </main>
                )
            }
        </div>
    )
}
