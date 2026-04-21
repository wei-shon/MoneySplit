import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Members from './pages/Members';
import ExpenseEditor from './pages/ExpenseEditor';
import Settlement from './pages/Settlement';
import Stats from './pages/Stats';
import Search from './pages/Search';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/members" element={<Members />} />
      <Route path="/expense/:id" element={<ExpenseEditor />} />
      <Route path="/settlement" element={<Settlement />} />
      <Route path="/stats" element={<Stats />} />
      <Route path="/search" element={<Search />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
