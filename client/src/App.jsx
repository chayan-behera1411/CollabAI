import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Workspace from './pages/Workspace';
import Login from './pages/Login';
import { ProtectedRoute } from './components/Loading states/ProtectedRoute';
// import { Route } from 'lucide-react';
import Home from './pages/Home';

export default function App() {
  return (
    <Routes>
      {/* PUBLIC ROUTE -> Landing Page & Lobby Hub */}
      <Route path="/" element={<Home />} />
      {/* PUBLIC ROUTE -> Auth Route */}
      <Route path="/login" element={<Login />} />

      {/* PROTECTED WORKSPACE ROUTE -> Secure route for Workspace page */}
      <Route
        path="/workspace/:roomId" 
        element={
          <ProtectedRoute>
            <Workspace />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}