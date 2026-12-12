import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';

const USERS_URL = 'https://campus-navigator-react-production.up.railway.app/users';

export default function UserProfile() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { User, setUser } = useAuth();
    const [editMode, setEditMode] = useState(false);
    const [showDeletePrompt, setShowDeletePrompt] = useState(false);
    const [email, setEmail] = useState(User?.email || '');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setEmail(User?.email || '');
    }, [User]);

    async function handleSave(event) {
        event.preventDefault();
        setMessage('');
        setIsSaving(true);

        try {
            const usersResponse = await fetch(USERS_URL);
            if (!usersResponse.ok) throw new Error();
            const users = await usersResponse.json();
            const newEmail = email.trim().toLowerCase();
            const duplicateEmail = users.some((user) =>
                String(user.id) !== String(User.id) &&
                user.email.toLowerCase() === newEmail
            );

            if (duplicateEmail) {
                setMessage('Another account already uses this email.');
                return;
            }

            const changes = { email: newEmail };
            if (password) changes.password = password;

            const response = await fetch(`${USERS_URL}/${encodeURIComponent(userId)}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(changes)
            });
            if (!response.ok) throw new Error();

            const updatedUser = await response.json();
            setUser(updatedUser);
            setPassword('');
            setEditMode(false);
            setMessage('Profile saved.');
        } catch {
            setMessage('Could not save your profile. Check that the JSON server is running.');
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDelete() {
        setMessage('');

        try {
            const response = await fetch(`${USERS_URL}/${encodeURIComponent(userId)}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error();

            setUser(null);
            navigate('/users/');
        } catch {
            setMessage('Could not delete your account. Check that the JSON server is running.');
        }
    }

    function handleLogout() {
        setUser(null);
        navigate('/campus-navigator');
    }

    if (!User || String(User.id) !== String(userId)) {
        return (
            <main className="user-profile-page">
                <div className="user-profile-card">
                    <h2>Please log in to view this profile.</h2>
                    <button className="user-profile-btn primary" onClick={() => navigate('/users/')}>
                        Go to Login
                    </button>
                </div>
            </main>
        );
    }

    const universityId = User.universityId || User.id;
    const displayRole = User.label || User.role || 'User';

    return (
        <main className="user-profile-page">
            <section className="user-profile-card">
                <button className="user-profile-btn" onClick={() => navigate('/campus-navigator')}>
                    <i className="fa-solid fa-arrow-left"></i> Back to Campus
                </button>
                <div className="user-profile-header">
                    <h2>Welcome {User.label || 'profile'}!</h2>
                    <div className="user-profile-actions">
                        <button className="user-profile-btn" onClick={handleLogout}>Log-out</button>
                        <button className="user-profile-btn danger" onClick={() => {
                            setMessage('');
                            setShowDeletePrompt(true);
                        }}>Delete</button>
                    </div>
                </div>

                {showDeletePrompt && (
                    <div className="user-profile-warning">
                        <p>This will permanently delete your account. Do you want to continue?</p>
                        <div className="user-profile-actions">
                            <button className="user-profile-btn" onClick={() => setShowDeletePrompt(false)}>
                                Cancel
                            </button>
                            <button className="user-profile-btn danger" onClick={handleDelete}>
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                )}

                <div className="user-profile-details">
                    <div className="user-profile-details-header">
                        <h3>My details</h3>
                        {!editMode && (
                            <button className="user-profile-btn" onClick={() => {
                                setMessage('');
                                setEditMode(true);
                            }}>Edit</button>
                        )}
                    </div>

                    {editMode && (
                        <form className="user-profile-edit-form" onSubmit={handleSave}>
                            <label htmlFor="profile-email">Email</label>
                            <input id="profile-email" type="email" value={email}
                                onChange={(event) => setEmail(event.target.value)} required />
                            <label htmlFor="profile-password">New password</label>
                            <input id="profile-password" type="password" value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Leave blank to keep your current password" />
                            <div className="user-profile-actions">
                                <button className="user-profile-btn primary" type="submit" disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button className="user-profile-btn" type="button" onClick={() => {
                                    setEmail(User.email || '');
                                    setPassword('');
                                    setEditMode(false);
                                    setMessage('');
                                }}>Cancel</button>
                            </div>
                        </form>
                    )}

                    {message && <p className="auth-error">{message}</p>}

                    <div className="user-profile-info">
                        <div className="user-profile-avatar-wrap">
                            {User.profileImage ? (
                                <img src={User.profileImage} alt="User profile" className="user-profile-image" />
                            ) : (
                                <div className="user-profile-avatar-fallback" aria-label="Profile image placeholder">
                                    {(User.label || User.email || 'U').charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <div className="user-profile-fields">
                            <p><span>Email: </span>{User.email}</p>
                            <p><span>University ID: </span>{universityId}</p>
                            <p><span>Role: </span>{displayRole}</p>
                            {User.gender && <p><span>Gender: </span>{User.gender}</p>}
                            {User.shift && <p><span>Shift: </span>{User.shift}</p>}
                            <p><span>Joined on: </span>{User.joinedOn
                                ? new Date(User.joinedOn).toLocaleDateString()
                                : 'Not available'}</p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
