
// src/App.tsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';

import LandingPage from './components/LandingPage';
import MapPage from './components/MapPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/karta" element={<MapPage />} />
      </Routes>
    </BrowserRouter>
  );
}
