import React, { useState } from 'react'
import { useAuth } from '../Context/AuthContext';
import { Outlet, UNSAFE_SingleFetchRedirectSymbol } from 'react-router-dom';
import { useParams } from "react-router-dom";

export default function UserProfile() {
    const { userId } = useParams();
    const [signoutFinal, openSignoutFinal] = useState(false);
    const [signoutCheck, setSignoutCheck] = useState(false);
    const [EditMode, setEditMode] = useState(false);
    const { User, setUser } = useAuth();
    const handleLogout = () => {
        setUser(null);
    }
    const handleSignout = () => {
        openSignoutFinal(true);
        if (!signoutCheck) {
            return;
        }
        const updatedUsers = JSON.parse(localStorage.getItem('users')).filter((user) =>
            user.id !== currentUser.id);
        localStorage.setItem('users', JSON.stringify(updatedUsers));

        setUser(null);
    }
    return (
        <div className="user-profile-page">
            {User &&
                <div className="user-profile-card">
                    <div className="user-profile-header">
                        <h2>Welcome {userId}!</h2>
                        <div className="user-profile-actions">
                            <button className="user-profile-btn" onClick={handleLogout}>Log-out</button>
                            <button className="user-profile-btn danger" onClick={handleSignout}>Sign-out</button>
                        </div>
                    </div>
                    {signoutFinal &&
                        <div className="user-profile-warning">
                            <p>This action will delete your account <strong>permanently</strong> from Explore U.</p>
                            <p>Do you wish to proceed?</p>
                            <div className="user-profile-actions">
                                <button className="user-profile-btn" onClick={() => {
                                    openSignoutFinal(false);
                                }}>Cancel</button>
                                <button className="user-profile-btn danger" onClick={() => {
                                    setSignoutCheck(true)
                                }}>Proceed</button>
                            </div>
                        </div>}
                    <div className="user-profile-details">
                        <div className="user-profile-details-header">
                            <h3>My details</h3>
                            <button className="user-profile-btn" onClick={() => {
                                setEditMode(true);
                            }}>Edit</button>
                        </div>
                        {
                            EditMode && (
                                <div className="user-profile-edit-form">
                                    <input type="email" placeholder="Email" />
                                    <input type="password" placeholder="Password" />
                                    <button className="user-profile-btn primary">Save Changes</button>
                                </div>
                            )
                        }
                        <div className="user-profile-info">
                            <div className="user-profile-avatar-wrap">
                                <img
                                    src={User?.profileImage || "/default-profile.png"}
                                    alt="User Profile"
                                    className="user-profile-image"
                                />
                            </div>
                            <div className="user-profile-fields">
                                <p><span>Email: </span>{User.email}</p>
                                <p>University Id: <span>{User.id}</span></p>
                                <p><span>STUDENT</span></p>
                                <p>Joined on: <span>{User.joinedOn}</span></p>
                            </div>
                        </div>
                    </div>
                </div>}

        </div>
    )
}
