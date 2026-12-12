import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import './admin.css'

export default function Admin() {

    const { setUser } = useAuth();
    const navigate = useNavigate();
    const [userCount, setUserCount] = useState(0);
    const [theme, setTheme] = useState(() => {
        try {
            const savedTheme = JSON.parse(localStorage.getItem('map-theme'));
            const selectedTheme = savedTheme?.theme || savedTheme;
            const availableThemes = ['campus', 'midnight', 'cartographic', 'blueprint', 'monochrome'];
            return availableThemes.includes(selectedTheme) ? selectedTheme : 'campus';
        } catch {
            return 'campus';
        }
    });
    const [darkMode, setDarkMode] = useState(
        () => localStorage.getItem("darkMode") === "true"
    );

    useEffect(() => {
        function updateTheme() {
            try {
                const savedTheme = JSON.parse(localStorage.getItem('map-theme'));
                const selectedTheme = savedTheme?.theme || savedTheme;
                const availableThemes = ['campus', 'midnight', 'cartographic', 'blueprint', 'monochrome'];
                setTheme(availableThemes.includes(selectedTheme) ? selectedTheme : 'campus');
            } catch {
                setTheme('campus');
            }
            setDarkMode(localStorage.getItem("darkMode") === "true");
        }

        window.addEventListener("storage", updateTheme);
        window.addEventListener("campus-theme-updated", updateTheme);
        window.addEventListener("campus-dark-mode-updated", updateTheme);
        return () => {
            window.removeEventListener("storage", updateTheme);
            window.removeEventListener("campus-theme-updated", updateTheme);
            window.removeEventListener("campus-dark-mode-updated", updateTheme);
        };
    }, []);

    useEffect(() => {
        fetch("https://campus-navigator-react-production.up.railway.app/users")
            .then((response) => {
                if (!response.ok) throw new Error("Could not load users");
                return response.json();
            })
            .then((users) => {
                setUserCount(
                    Array.isArray(users)
                        ? users.filter((user) => user.role !== "admin").length
                        : 0
                );
            })
            .catch(() => setUserCount(0));
    }, []);

    function handleLogout() {
        setUser(null);
        navigate("/campus-navigator");
    }

    return (
        <div
            className="admin-layout"
            data-theme={darkMode ? "dark" : "campus"}
            data-map-theme={theme}
        >
            <header className="admin-header">

                <h3>Welcome Admin - Dashboard</h3>

                <button
                    className="admin-logout-btn"
                    onClick={() => navigate("/campus-navigator")}
                >
                    Back to Campus
                </button>

                <button
                    className="admin-logout-btn"
                    onClick={handleLogout}
                >
                    Log Out
                </button>

            </header>

            <main className="admin-main">

                <aside className="admin-sidebar">

                    <NavLink to="/admin/userfeedback">
                        <div className="admin-nav-item">
                            <button type="button">
                                <i className="fa-solid fa-comment-dots"></i>
                            </button>
                            <p>User Feedbacks <span></span></p>
                        </div>
                    </NavLink>

                    <NavLink to="/admin/editing-map-locations">
                        <div className="admin-nav-item">
                            <button type="button">
                                <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <p>Edit Map<span></span></p>
                        </div>
                    </NavLink>

                    <NavLink to="/admin/graphs">
                        <div className="admin-nav-item">
                            <button type="button">
                                <i className="fa-solid fa-chart-column"></i>
                            </button>
                            <p>Analytics<span></span></p>
                        </div>
                    </NavLink>

                </aside>

                <div className="admin-content-wrap">
                    <div id="admin-content">
                        <Outlet context={{ mapTheme: theme }} />
                    </div>
                </div>

            </main>

            <footer className="admin-footer">
                <p>Total Users: <strong>{userCount}</strong></p>
            </footer>

        </div>
    );
}
