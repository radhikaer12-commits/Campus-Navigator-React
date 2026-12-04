import React, { useEffect } from 'react'
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
export default function Profile() {
    const navigate = useNavigate();
    const [isloggingin, setloggingin] = useState(true);
    const [loginId, setLoginId] = useState("");
    const { User, setUser } = useAuth();
    const { visitorsMode, setVisitorsMode } = useAuth();

    const handleLogin = () => {
        const existingUsers = JSON.parse(
            localStorage.getItem("users") || "[]"
        );

        const loggedInUser = existingUsers.find(
            (user) =>
                user.id === loginId &&
                user.password === password
        );

        if (loggedInUser) {
            setUser(loggedInUser);
            alert("Login Successfull!");
            navigate(`/campus-navigator`);
        } else {
            alert("Invalid University ID or Password!");
        }
    };
    const [universityId, setUniversityId] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [label, setLabel] = useState('');
    const [shift, setShift] = useState('');
    const [gender, setGender] = useState('');
    const [profileImage, setProfileImage] = useState(null);

    const handleSignUp = () => {
        const existingUsers = JSON.parse(
            localStorage.getItem("users") || "[]"
        );

        const existingUser = existingUsers.find(
            (user) => user.id === universityId || user.email === email
        );

        if (existingUser) {
            alert("Seems like we already have a user with this email or id.. Signup Failed");
            return;
        }
        const user = {
            id: universityId,
            email: email,
            password: password,
            label: label,
            shift: shift,
            gender: gender,
            profileImage: profileImage,
            joinedOn: new Date().toISOString()

        }
        const updatedUsers = [...existingUsers, user];
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        setUser(user);
        alert('Account created successfully!');
        navigate(`/users/${user.id}`);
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
                        <form action="submit">
                            <input type="email" placeholder='Enter your valid email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)} />

                            <input type="tel" placeholder='Enter your University ID' val={loginId}
                                onChange={(e) => setLoginId(e.target.value)} required />
                            <input type="password" placeholder='Enter the previously set password' required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </form>
                        <p>New User? <button onClick={() => {
                            setloggingin(false);
                        }}>Sign - In Now!</button></p>
                        <button type='Submit' onClick={() => handleLogin()}>Login</button>

                    </div>
                )
            }
            {
                !isloggingin && (
                    <div id='signup-container'>
                        <h2>Welcome to Explore U.</h2>
                        <h3>Create an account now to unlock access to new Explore U. features!</h3>
                        <form action="submit">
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
                            <input type="number" placeholder='Enter your valid University ID'
                                value={universityId}
                                onChange={(e) => setUniversityId(e.target.value)} />
                            <input type="email" placeholder='Enter your valid email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)} />
                            <input type="password" placeholder='Enter your password'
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


                        </form>
                        <p>Already have an account ? <button onClick={() => {
                            setloggingin(true);
                        }}>Login Now!</button></p>
                        <button type='Submit' onClick={() => handleSignUp()}>Sign-Up</button>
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
