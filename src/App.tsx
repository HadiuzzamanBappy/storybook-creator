import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import StoryPlanner from './pages/StoryPlanner';
import { SettingsModal } from './components/SettingsModal';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950 font-sans selection:bg-blue-500/30 selection:text-blue-200">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/planner" element={<StoryPlanner />} />
        </Routes>
        <SettingsModal />
      </div>
    </Router>
  );
}

export default App;
