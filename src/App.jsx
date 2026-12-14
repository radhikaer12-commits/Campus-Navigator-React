import { lazy, Suspense, useEffect } from "react";
import { useAuth } from "./Context/AuthContext";
import LandingPage from "./components/LandingPage";
import CampusNavigator from "./components/CampusNavigator";
import { Routes, Route, Navigate, useParams } from "react-router-dom"
import { CampusLegend } from "./components/CampusLegend";
import Admin from "./components/Admin";
import Userfeedback from "./components/Userfeedback";

import "./App.css";
import "./components/howtouse.css";
import "./components/navigationui.css";
import "./components/mylocation.css";
import "./components/searchfilter.css";
import "./components/mapthemepalette.css";
import "./components/filters.css";
import "./components/infopanel.css";
import "./components/ui/toast.css";
import "./components/ui/modal.css";
import "./components/mobilemenu.css";
import "./components/notifications.css";
import "./components/recentlocations.css";
import "./components/profile.css";
import Profile from "./components/Profile";
import UserProfile from "./components/UserProfile";
import MapInformation from "./components/MapInformation";
import FeedbackForm from "./components/FeedbackForm";
import "./components/responsive.css";

import FoodOutletBrowser from "./components/FoodOutletBrowser";
import Events from "./components/Events";
import EventsLayout from "./components/EventsLayout";
import EventRegistration from "./components/EventRegistration";
import MyRegistrations from "./components/MyRegistrations";
const AdminGraphs = lazy(() => import("./components/AdminGraphs"));

function RequireAdmin({ children }) {
  const { User } = useAuth();

  if (!User) return <Navigate to="/users/" replace />;
  if (User.role !== "admin") return <Navigate to="/campus-navigator" replace />;

  return children;
}

function RequireUserProfile() {
  const { User } = useAuth();
  const { userId } = useParams();

  if (!User) return <Navigate to="/users/" replace />;
  if (String(User.id) !== String(userId)) {
    return <Navigate to={`/users/${User.id}`} replace />;
  }

  return <UserProfile />;
}


function App() {
  useEffect(() => {
    const applySavedTheme = () => {
      const darkMode = localStorage.getItem("darkMode") === "true";
      document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "campus");
    };

    applySavedTheme();
    window.addEventListener("storage", applySavedTheme);
    window.addEventListener("campus-dark-mode-updated", applySavedTheme);
    return () => {
      window.removeEventListener("storage", applySavedTheme);
      window.removeEventListener("campus-dark-mode-updated", applySavedTheme);
    };
  }, []);

  return (
    <Routes>
      <Route path='/' element={<LandingPage />}></Route>
      <Route path='/campus-navigator' element={<CampusNavigator />}></Route>
      <Route
        path="/food-outlet/:outletId"
        element={<FoodOutletBrowser />}
      />
      <Route path="/events" element={<EventsLayout />}>
        <Route index element={<Navigate to="exploreevents" replace />} />
        <Route path="exploreevents" element={<Events />} />
        <Route path="registeringuser" element={<EventRegistration />} />
        <Route path="my-registrations" element={<MyRegistrations />} />
      </Route>

      <Route
        path="/campuslegend"
        element={<CampusLegend />}
      />
      <Route
        path="/users/"
        element={<Profile />}>

      </Route>
      <Route path="users/:userId"
        element={<RequireUserProfile />}>

      </Route>
      <Route path='/admin' element={<RequireAdmin><Admin /></RequireAdmin>}>
        <Route path='userfeedback' element={<Userfeedback />}></Route>
        <Route path='editing-map-locations' element={<MapInformation />}></Route>
        <Route
          path='graphs'
          element={
            <Suspense fallback={<p>Loading graphs...</p>}>
              <AdminGraphs />
            </Suspense>
          }
        />
      </Route>
      <Route path='/feedback-form' element={<FeedbackForm />}></Route>

    </Routes>

  );
}
export default App;
