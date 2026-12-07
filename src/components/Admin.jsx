import { NavLink, Outlet } from 'react-router-dom'
import './admin.css'

export default function Admin() {
    return (
        <div className="admin-layout">
            <header className="admin-header">
                <h3>Welcome Admin - Dashboard</h3>
                <button className="admin-logout-btn">Log Out</button>
            </header>
            <main className="admin-main">
                <aside className="admin-sidebar">
                    <NavLink to='/admin/Userfeedback'>
                        <div className="admin-nav-item">
                            <button type="button"><i className="fa-solid fa-comment-dots"></i></button>
                            <p>User Feedbacks <span></span></p>
                        </div>
                    </NavLink>
                    <NavLink to='/admin/editing-map-locations'>
                        <div className="admin-nav-item">
                            <button type="button"><i className="fa-solid fa-pen-to-square"></i></button>
                            <p>Edit Map<span></span></p>
                        </div>
                    </NavLink>
                </aside>
                <div className="admin-content-wrap">
                    <div id='admin-content'>
                        <Outlet />
                    </div>
                </div>
            </main>
            <footer className="admin-footer">
                <button type="button">x</button>
                <div>
                    <p>Total Users</p>
                </div>
            </footer>
        </div>
    )
}
