// import { useNavigate } from "react-router-dom";

<<<<<<< HEAD:campus-navigator-react/src/components/MobileMenu.jsx
// function MobileMenu({menuOpen,onHowToUse,onTheme,darkMode,onAbout,onRecent,onLegend
// }) {
//     const navigate = useNavigate();
//     const onHomeClick = ()=> {
//         navigate("/");
//     }
//     return (
//         <div id="mobile-menu" 
//         className={menuOpen ? "open" : ""}>
//             <button onClick={onHomeClick}>Home</button>
//             <button onClick={onHowToUse}>How to Use</button>
//             <button onClick={onRecent} id='recent-locations-btn'>Recent Locations</button>
//             <button onClick={onLegend}>Campus Legend</button>
//             <button onClick={onTheme}>{darkMode ? "Light Mode" : "Dark Mode"}</button>
//             <button onClick={onAbout} id="about-btn">About</button>
//         </div>
//     );
// }
=======
function MobileMenu({menuOpen,onHowToUse,onTheme,darkMode,onAbout,onRecent,onLegend
}) {
    const navigate = useNavigate();
    const onHomeClick = ()=> {
        navigate("/");
    }
    return (
        <div id="mobile-menu" 
        className={menuOpen ? "open" : ""}>
            <button onClick={onHomeClick}>Home</button>
            <button onClick={onHowToUse}>How to Use</button>
            <button onClick={onRecent} id='recent-locations-btn'>Recent Locations</button>
            <button onClick={onLegend}>Campus Legend</button>
            <button onClick={onTheme}>{darkMode ? "Light Mode" : "Dark Mode"}</button>
            <button onClick={onAbout} id="about-btn">About</button>
            <button onClick={()=>{
                navigate("/feedback-form");
            }} id="feedback-btn">Feedback</button>

        </div>
    );
}
>>>>>>> 72ad14a5fdc1094d4d365734c50f45f2de3b3ec6:src/components/MobileMenu.jsx

// export default MobileMenu;