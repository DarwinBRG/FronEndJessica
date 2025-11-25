import React from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'

// Importación de tus páginas
import LoginR from './pages/loginR.jsx'
import Menu from './pages/menu.jsx'
import Medallas from './pages/medallas.jsx'
import Ranking from './pages/ranking.jsx'
import User from './pages/user.jsx'
import QuizPage from './pages/quizpage.jsx'

import Navbar from './components/navbar.jsx'
import './styles.css'

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/log" replace />;
  
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0A0F1F" }}>
      <div className="pb-24">{children}</div>
      <Navbar />
    </div>
  );
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (token) return <Navigate to="/menu" replace />;
  return children;
};

function App() {
  return (
    <Routes>
      {/* Ruta raíz y Login */}
      <Route path="/" element={<Navigate to="/log" replace />} />
      <Route path="/log" element={<PublicRoute><LoginR /></PublicRoute>} />

      {/* Rutas protegidas específicas - DEBEN IR PRIMERO */}
      <Route path="/menu" element={<ProtectedRoute><Menu /></ProtectedRoute>} />
      <Route path="/user" element={<ProtectedRoute><User /></ProtectedRoute>} />
      <Route path="/med" element={<ProtectedRoute><Medallas /></ProtectedRoute>} />
      <Route path="/rank" element={<ProtectedRoute><Ranking /></ProtectedRoute>} />
      
      {/* 🎯 RUTA DINÁMICA PARA QUIZ - Con prefijo específico */}
      <Route 
        path="/quiz/:ruta" 
        element={
          <ProtectedRoute>
            <QuizPage />
          </ProtectedRoute>
        } 
      />

      {/* Ruta 404 - Página no encontrada */}
      <Route 
        path="*" 
        element={
          <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0A0F1F" }}>
            <div className="text-center">
              <h1 className="text-6xl font-bold mb-4" style={{ color: "#00E5FF" }}>404</h1>
              <p className="text-xl mb-6" style={{ color: "#94A3B8" }}>Página no encontrada</p>
              <a 
                href="/menu" 
                className="px-6 py-3 rounded-lg font-semibold inline-block"
                style={{ backgroundColor: "#00E5FF", color: "#0A0F1F" }}
              >
                Volver al menú
              </a>
            </div>
          </div>
        } 
      />
    </Routes>
  )
}

export default App