import LandingPage from "./components/LandingPage";
import CampusNavigator from "./components/CampusNavigator";
import { Routes, Route } from "react-router-dom"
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
// import "./components/mobilemenu.css";
import "./components/notifications.css";
import "./components/recentlocations.css";
<<<<<<< HEAD:campus-navigator-react/src/App.jsx
import Error from "./components/ui/Error";
=======
import "./components/profile.css";
import Profile from "./components/Profile";
import UserProfile from "./components/UserProfile";
import MapInformation from "./components/MapInformation";
import FeedbackForm from "./components/FeedbackForm";


>>>>>>> 72ad14a5fdc1094d4d365734c50f45f2de3b3ec6:src/App.jsx

function App() {

  return (
    <Routes>
      <Route path='/' element={<LandingPage />}></Route>
      <Route path='/campus-navigator' element={<CampusNavigator />}></Route>

      <Route
        path="/campuslegend"
        element={<CampusLegend />}
      />

      <Route
        path="/campuslegend/feedback"
        element={<CampusLegend />}
      />
      <Route
        path="/users/"
        element={<Profile />}>

      </Route>
      <Route path="users/:userId"
        element={<UserProfile />}>

      </Route>
      <Route path='/admin' element={<Admin />}>
        <Route path='userfeedback' element={<Userfeedback />}></Route>
        <Route path='editing-map-locations' element={<MapInformation />}></Route>
      </Route>
      <Route path='/feedback-form' element={<FeedbackForm />}></Route>

      <Route
        path="*"
        element={<Error />}
      />

    </Routes>

  );
}
export default App;