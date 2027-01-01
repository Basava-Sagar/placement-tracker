import { NavLink, Route, Routes } from 'react-router-dom';
import DrivesPage from './pages/DrivesPage.jsx';
import DrivePage from './pages/DrivePage.jsx';
import StudentsPage from './pages/StudentsPage.jsx';

export default function App() {
  return (
    <>
      <header>
        <strong>Placement Drive Tracker</strong>
        <nav>
          <NavLink to="/" end>Drives</NavLink>
          <NavLink to="/students">Students</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<DrivesPage />} />
          <Route path="/drives/:id" element={<DrivePage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
