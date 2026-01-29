// src/App.jsx
import { useEffect } from "react";
import { useLocation, Routes, Route } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

// Competition actions
import {
  listCompetitionsAsync,
  selectCompetitionAsync,
} from "./actions/thunk/competitionAsyncActions";

// Components
import Navbar from "./components/Navbar";
import Notification from "./components/Notification";
import MainLayout from "./components/layout/MainLayout";


// Pages 
import Home from "./pages/Home";
import CompetitionInformation from "./pages/CompetitionInformation";
import Events from "./pages/Events";
import SingleEvent from "./pages/SingleEvent";
import Participants from "./pages/Participants";
import SingleParticipant from "./pages/SingleParticipant";
import Judges from "./pages/Judges";
import SingleJudge from "./pages/SingleJudge";
import SingleDiver from "./pages/SingleDiver";
import Schedule from "./pages/Schedule";
import Teams from "./pages/Teams";
import SingleTeam from "./pages/SingleTeam";
import EventGroups from "./pages/EventGroups";
import SingleEventGroup from "./pages/SingleEventGroup";
import CreateEventGroup from "./pages/CreateEventGroup";
import Scoring from "./pages/Scoring";
import CheckEvent from "./components/CheckEvent";
import Print from "./pages/Print";
import Results from "./pages/Results";
import ResultsInput from "./pages/ResultsInput";
import RuleSets from "./pages/RuleSets";
import SingleRuleset from "./pages/SingleRuleSet";
import Leaderboard from "./components/Leaderboard";
import PublicLeaderboard from "./pages/PublicLeaderboard";
import LeaderboardControl from "./pages/LeaderboardControl";

// Global styles
import "./styles/index.css";

export default function App() {
  const dispatch = useDispatch();
  const location = useLocation();

  const currentCompetition = useSelector(
    (state) => state.competition?.currentCompetition || null
  );
  const notification = useSelector((state) => state.notification);

 // Fetch competitions list on mount
  useEffect(() => {
    dispatch(listCompetitionsAsync());
  }, [dispatch]);

// after list loads, try select the last chosen id from localStorage
  useEffect(() => {
    const savedId = localStorage.getItem("selectedCompetitionId");
    if (savedId && !currentCompetition) {
      dispatch(selectCompetitionAsync(savedId));
    }
   // run once after mount (currentCompetition in deps would reselect unnecessarily)
   // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  // Layout rules
  const isLandingPage = location.pathname === "/";
  const isPublicLeaderboard = location.pathname === "/public-leaderboard";

  const showNavbar = !isLandingPage && !isPublicLeaderboard;

// Public leaderboard gets its own full-screen layout
  if (isPublicLeaderboard) {
    return (
      <Routes>
        <Route path="/public-leaderboard" element={<PublicLeaderboard />} />
      </Routes>
    );
  }

  return (
    <div
      className={
        showNavbar
          ? "min-h-screen flex gap-12 bg-gray-50"
          : "min-h-screen bg-gray-50"
      }
    >
      {/* Sidebar */}
      {showNavbar && <Navbar />}

      {/* Main Content */}
      <div className={showNavbar ? "flex-1" : ""}>
        {notification && <Notification />}

        <main className={`${showNavbar ? "pl-9" : ""}`}>
          {isLandingPage ? (
            // Home page without layout
            <Routes>             
              <Route path="/" element={<Home />} />
            </Routes>
          ) : (
            // All other pages WITH MainLayout           
            <MainLayout>             
              <Routes>
                {/* Competition core */}
                <Route path="/competition" element={<CompetitionInformation />} />
                <Route path="/events" element={<Events />} />
                <Route path="/events/:id" element={<SingleEvent />} />
                <Route path="/participants" element={<Participants />} />
                <Route path="/participants/:id" element={<SingleParticipant />} />
                <Route path="/judges" element={<Judges />} />
                <Route path="/judges/:id" element={<SingleJudge />} />
                <Route path="/diver/:id" element={<SingleDiver />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/teams" element={<Teams />} />
                <Route path="/teams/:id" element={<SingleTeam />} />

                {/* Event Groups */}
                <Route path="/event-groups" element={<EventGroups />} />
                <Route
                  path="/event-groups/:groupId"
                  element={<SingleEventGroup />}
                />
                <Route path="/event-groups/new" element={<CreateEventGroup />} />

                {/* Scoring / Printing / Checks */}
                <Route path="/results" element={<Results />} />
                <Route path="/results-input" element={<ResultsInput />} />
                <Route path="/scoring" element={<Scoring />} />
                <Route path="/checkEvent" element={<CheckEvent />} />
                <Route path="/print" element={<Print />} />

                {/* Rule Sets */}
                <Route path="/rulesets" element={<RuleSets />} />
                <Route path="/rulesets/:ruleset" element={<SingleRuleset />} />

                {/* Leaderboards */}
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route
                  path="/leaderboard-control"
                  element={<LeaderboardControl />}
                />
              </Routes>
            </MainLayout>
          )}
        </main>
      </div>
    </div>
  );
}
