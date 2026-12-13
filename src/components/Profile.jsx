import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
export default function Profile() {
    const navigate = useNavigate();
    const [isloggingin, setloggingin] = useState(true);
    const [loginId, setLoginId] = useState("");
    const { setUser } = useAuth();
    const { setVisitorsMode } = useAuth();
    const [authError, setAuthError] = useState('');

    const handleLogin = async (event) => {
        event.preventDefault();
        setAuthError('');

        try {
            const response = await fetch('https://campus-navigator-react-production.up.railway.app/users');
            if (!response.ok) throw new Error();

            const users = await response.json();
            const loggedInUser = users.find((user) =>
                String(user.universityId || user.id) === loginId.trim() &&
                user.email.toLowerCase() === email.trim().toLowerCase() &&
                user.password === password
            );

            if (!loggedInUser) {
                setAuthError('Email, University ID, or password is incorrect.');
                return;
            }

            setUser(loggedInUser);
            const pendingEvent = sessionStorage.getItem("pendingEventRegistration");
            navigate(loggedInUser.role === 'admin'
                ? '/admin/userfeedback'
                : pendingEvent ? '/events/registeringuser' : '/campus-navigator');
        } catch {
            setAuthError('Could not connect to the account database. Start the JSON server and try again.');
        }
    };
    const [universityId, setUniversityId] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [label, setLabel] = useState('');
    const [shift, setShift] = useState('');
    const [gender, setGender] = useState('');
    const [profileImage, setProfileImage] = useState(null);

    const handleSignUp = async (event) => {
        event.preventDefault();
        setAuthError('');

        try {
            const usersResponse = await fetch('https://campus-navigator-react-production.up.railway.app/users');
            if (!usersResponse.ok) throw new Error();
            const users = await usersResponse.json();
            const newId = universityId.trim();
            const newEmail = email.trim().toLowerCase();

            const existingUser = users.find((user) =>
                String(user.universityId || user.id) === newId ||
                user.email.toLowerCase() === newEmail
            );

            if (existingUser) {
                setAuthError('An account already uses this University ID or email.');
                return;
            }

            const newUser = {
                universityId: newId,
                email: newEmail,
                password,
                label,
                shift,
                gender,
                profileImage,
                joinedOn: new Date().toISOString()
            };
            const response = await fetch('https://campus-navigator-react-production.up.railway.app/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });
            if (!response.ok) throw new Error();

            const savedUser = await response.json();
            setUser(savedUser);
            navigate(`/users/${savedUser.id}`);
        } catch {
            setAuthError('Could not connect to the account database. Start the JSON server and try again.');
        }
    }
    return (
        <div id='main-container'>
            <button id='back-btn' onClick={() => {
                navigate("/campus-navigator");
            }}><i className="fa-solid fa-arrow-left"></i></button>
            {
                isloggingin && (
                    <div id='login-container'>
                        <h2>Welcome Back!</h2>
                        <h3>Log in to your account to continue Explore U. services. <i className="fa-regular fa-face-smile"></i></h3>
                        <form onSubmit={handleLogin}>
                            <input type="email" placeholder='Enter your valid email' required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)} />

                            <input type="tel" placeholder='University ID (demo admin uses: admin)' value={loginId}
                                onChange={(e) => setLoginId(e.target.value)} required />
                            <input type="password" placeholder='Enter the previously set password' required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            {authError && <p className="auth-error">{authError}</p>}
                            <button type="submit">Login</button>
                        </form>
                        <p>New User? <button onClick={() => {
                            setloggingin(false);
                        }}>Sign - In Now!</button></p>

                    </div>
                )
            }
            {
                !isloggingin && (
                    <div id='signup-container'>
                        <h2>Welcome to Explore U.</h2>
                        <h3>Create an account now to unlock access to new Explore U. features!</h3>
                        <form onSubmit={handleSignUp}>
                            <div className="profile-image-upload">
                                <label htmlFor="profileImage">Upload Profile Picture</label>

                                <input
                                    type="file"
                                    id="profileImage"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files[0];

                                        if (file) {
                                            const reader = new FileReader();

                                            reader.onloadend = () => {
                                                setProfileImage(reader.result);
                                            };

                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />

                                {profileImage && (
                                    <img
                                        src={profileImage}
                                        alt="Profile Preview"
                                        width="100"
                                    />
                                )}
                            </div>
                            <input type="number" placeholder='Enter your valid University ID' required
                                value={universityId}
                                onChange={(e) => setUniversityId(e.target.value)} />
                            <input type="email" placeholder='Enter your valid email' required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)} />
                            <input type="password" placeholder='Enter your password' required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <div className="gender-options">
                                <p>Gender</p>

                                <label>
                                    <input
                                        type="radio"
                                        name="gender"
                                        value="Male"
                                        checked={gender === 'Male'}
                                        onChange={(e) => setGender(e.target.value)}
                                        required
                                    />
                                    Male
                                </label>

                                <label>
                                    <input
                                        type="radio"
                                        name="gender"
                                        value="Female"
                                        checked={gender === 'Female'}
                                        onChange={(e) => setGender(e.target.value)}
                                    />
                                    Female
                                </label>
                            </div>
                            <div className="radio-group">
                                <p>Select your role</p>

                                {['Student', 'Faculty', 'Worker'].map((item) => (
                                    <label key={item}>
                                        <input
                                            type="radio"
                                            name="role"
                                            value={item}
                                            checked={label === item}
                                            onChange={(e) => setLabel(e.target.value)}
                                            required
                                        />
                                        {item}
                                    </label>
                                ))}
                            </div>
                            <div className="radio-group">
                                <p>Select your shift</p>

                                {['Morning', 'Evening'].map((item) => (
                                    <label key={item}>
                                        <input
                                            type="radio"
                                            name="shift"
                                            value={item}
                                            checked={shift === item}
                                            onChange={(e) => setShift(e.target.value)}
                                            required
                                        />
                                        {item} Shift
                                    </label>
                                ))}
                            </div>
                            {authError && <p className="auth-error">{authError}</p>}
                            <button type="submit">Sign-Up</button>
                        </form>
                        <p>Already have an account ? <button onClick={() => {
                            setloggingin(true);
                        }}>Login Now!</button></p>
                        <div id='visitors-mode-container'>
                            <p>OR</p>
                            <h4>Don't want to Sign - Up? - Enable <strong>Visitor's Mode</strong> to temporarily access all the Explore U. features.</h4>
                            <button onClick={() => {
                                setVisitorsMode(true);
                                alert("Visitor's Mode Enabled for next 30 mins");
                                navigate('/campus-navigator');
                                setTimeout(() => {
                                    setVisitorsMode(false)
                                }, 30 * 60 * 1000)
                            }}>Enable Visitor's Mode</button>
                        </div>
                    </div>
                )
            }
        </div>
    )
}
