import React from 'react';
import Navbar from './components/Navbar/Navbar';
import AppRoutes from './routes/AppRoutes';
import './App.css';

// ─── App Root shell ────────────────────────────────────────────────────────────
function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <AppRoutes />
      </main>
    </div>
  );
}

export default App;