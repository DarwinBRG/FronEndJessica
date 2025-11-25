import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Mail, Zap, Flame, Target, Calendar, TrendingUp, Award } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = import.meta.env.VITE_API_URL || "https://backendjes.onrender.com";

function getToken() {
  return localStorage.getItem("token");
}

export default function UserProfileModule() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [estadisticas, setEstadisticas] = useState(null);
  const [userEmail, setUserEmail] = useState(null);

  // ==========================
  // 1️⃣ CARGAR PERFIL Y ESTADÍSTICAS
  // ==========================
  const fetchUserData = async () => {
    try {
      const token = getToken();
      if (!token) {
        navigate("/log");
        return;
      }

      const authRes = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const authData = await authRes.json();

      if (!authRes.ok || !authData.success) {
        if (authRes.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/log");
          throw new Error("Sesión expirada");
        }
        throw new Error(authData.error || "Error cargando sesión");
      }

      setUserEmail(authData.usuario?.email || null);

      const [perfilRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/usuarios/perfil`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/usuarios/estadisticas`, {
          headers: { Authorization: `Bearer ${token}` },
        })
      ]);

      const perfilData = await perfilRes.json();
      const statsData = await statsRes.json();

      if (!perfilRes.ok || !perfilData.success) {
        if (perfilRes.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/log");
          throw new Error("Sesión expirada");
        }
        throw new Error(perfilData.error || "Error cargando perfil");
      }

      setUserData(perfilData.data);
      
      if (statsRes.ok && statsData.success) {
        setEstadisticas(statsData.data);
      }

    } catch (error) {
      console.error("Error cargando datos:", error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // ==========================
  // 2️⃣ LOGOUT
  // ==========================
  const handleLogout = async () => {
    try {
      const token = getToken();
      if (token) {
        await fetch(`${API_URL}/api/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      toast.success("Sesión cerrada correctamente", {
        position: "top-right",
        autoClose: 2000,
        onClose: () => navigate("/log"),
      });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      toast.error("Error al cerrar sesión");
    }
  };

  const getLevelColor = (nivel) => {
    const colors = {
      Principiante: "#3B82F6",
      Intermedio: "#FBBF24",
      Avanzado: "#F43F5E",
      Experto: "#10B981",
    };
    return colors[nivel] || "#3B82F6";
  };

  // Render de Carga
  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-[#0A0F1F] to-[#111827] flex items-center justify-center px-4">
        <ToastContainer theme="dark" />
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00E5FF]"></div>
          <p className="text-white text-lg sm:text-xl text-center">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  // Render si falla la carga
  if (!userData) {
    return (
      <div className="h-screen bg-gradient-to-br from-[#0A0F1F] to-[#111827] flex items-center justify-center px-4">
        <ToastContainer theme="dark" />
        <div className="text-center">
          <p className="text-white text-lg sm:text-xl mb-4">No se pudo cargar el perfil.</p>
          <button
            onClick={() => navigate("/menu")}
            className="px-6 py-3 bg-[#00E5FF] text-[#0A0F1F] rounded-lg font-semibold hover:bg-[#00E5FF]/90 transition-colors"
          >
            Volver al menú
          </button>
        </div>
      </div>
    );
  }

  // Render del Avatar
  const avatar = userData.avatar_url ? (
    <img
      src={userData.avatar_url}
      alt={`Avatar de ${userData.nombre}`}
      className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-[#00E5FF] shadow-lg"
    />
  ) : (
    <div
      className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full flex items-center justify-center text-3xl sm:text-4xl font-bold border-4"
      style={{
        backgroundColor: userData.avatar_color || "#00E5FF",
        color: "#0A0F1F",
        borderColor: "#00E5FF",
        boxShadow: `0 0 20px ${userData.avatar_color || "#00E5FF"}80`,
      }}
    >
      {userData.nombre?.charAt(0).toUpperCase() || "U"}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0F1F] to-[#111827] px-4 py-4 sm:px-6 sm:py-6 md:px-8 md:py-8 overflow-y-auto pb-24">
      <ToastContainer theme="dark" position="top-center" />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6 max-w-4xl mx-auto">
        <h1 
          className="text-2xl sm:text-3xl md:text-4xl font-bold text-white text-center sm:text-left" 
          style={{ textShadow: "0 0 10px #00E5FF" }}
        >
          Mi Perfil
        </h1>
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 px-4 py-2.5 sm:px-5 sm:py-2 bg-red-500/20 border border-red-500 hover:bg-red-500 hover:text-white text-red-400 rounded-lg transition-all duration-300 text-sm sm:text-base active:scale-95"
          aria-label="Cerrar sesión"
        >
          <LogOut size={18} className="sm:w-5 sm:h-5" />
          <span className="font-medium">Cerrar Sesión</span>
        </button>
      </div>

      <div className="flex flex-col gap-4 sm:gap-6 max-w-4xl mx-auto">
        {/* Card Principal de perfil */}
        <div
          className="p-6 sm:p-8 rounded-2xl backdrop-blur-md border relative overflow-hidden"
          style={{
            background: "linear-gradient(145deg, rgba(17, 24, 39, 0.9), rgba(10, 15, 31, 0.9))",
            borderColor: "#00E5FF",
            boxShadow: "0 0 30px rgba(0, 229, 255, 0.1)",
          }}
        >
          <div className="flex flex-col items-center">
            <div className="mb-4 transform hover:scale-105 transition-transform duration-300">
              {avatar}
            </div>

            {/* Nombre y Email */}
            <div className="text-center space-y-3 w-full">
              <h2 className="text-2xl sm:text-3xl md:text-4xl text-white font-bold tracking-wide break-words px-2">
                {userData.nombre}
              </h2>
              <div className="text-gray-300 flex items-center justify-center gap-2 px-3 py-2 sm:px-4 rounded-full bg-gray-800/50 border border-gray-700 mx-auto max-w-full">
                <Mail size={16} className="text-[#00E5FF] flex-shrink-0" />
                <span className="text-xs sm:text-sm md:text-base font-medium truncate max-w-[250px] sm:max-w-none">
                  {userEmail || userData.email}
                </span>
              </div>
            </div>

            {/* Nivel Badge */}
            <div className="mt-6">
              <span
                className="px-5 py-2 sm:px-6 rounded-full font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg inline-block"
                style={{
                  color: "#0A0F1F",
                  backgroundColor: getLevelColor(userData.nivel),
                  boxShadow: `0 0 20px ${getLevelColor(userData.nivel)}60`,
                }}
              >
                {userData.nivel}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
          {/* Puntos */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#111827]/80 border border-blue-500/30 hover:border-blue-500 transition-colors group active:scale-95">
            <div className="flex items-center gap-2 sm:gap-3 text-blue-400 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                <Zap size={20} className="sm:w-6 sm:h-6" />
              </div>
              <span className="font-medium text-sm sm:text-base">Puntos Totales</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-white pl-1">{userData.puntos_totales}</p>
          </div>

          {/* Racha Actual */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#111827]/80 border border-yellow-500/30 hover:border-yellow-500 transition-colors group active:scale-95">
            <div className="flex items-center gap-2 sm:gap-3 text-yellow-400 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-yellow-500/10 group-hover:bg-yellow-500/20 transition-colors">
                <Flame size={20} className="sm:w-6 sm:h-6" />
              </div>
              <span className="font-medium text-sm sm:text-base">Racha Actual</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-white pl-1">
              {userData.racha_actual} <span className="text-xs sm:text-sm font-normal text-gray-500">días</span>
            </p>
          </div>

          {/* Mejor Racha */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#111827]/80 border border-green-500/30 hover:border-green-500 transition-colors group active:scale-95">
            <div className="flex items-center gap-2 sm:gap-3 text-green-400 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                <Target size={20} className="sm:w-6 sm:h-6" />
              </div>
              <span className="font-medium text-sm sm:text-base">Mejor Racha</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-white pl-1">
              {userData.mejor_racha} <span className="text-xs sm:text-sm font-normal text-gray-500">días</span>
            </p>
          </div>

          {/* Último Acceso */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#111827]/80 border border-cyan-500/30 hover:border-cyan-500 transition-colors group active:scale-95">
            <div className="flex items-center gap-2 sm:gap-3 text-cyan-400 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-cyan-500/10 group-hover:bg-cyan-500/20 transition-colors">
                <Calendar size={20} className="sm:w-6 sm:h-6" />
              </div>
              <span className="font-medium text-sm sm:text-base">Último Acceso</span>
            </div>
            <p className="text-base sm:text-lg text-white pl-1 font-mono">
              {userData.ultimo_acceso
                ? new Date(userData.ultimo_acceso).toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"}
            </p>
          </div>
        </div>

        {/* Estadísticas Adicionales */}
        {estadisticas && (
          <>
            {/* Progreso General */}
            <div className="p-5 sm:p-6 rounded-xl bg-[#111827]/80 border border-purple-500/30">
              <div className="flex items-center gap-2 sm:gap-3 text-purple-400 mb-4">
                <div className="p-1.5 sm:p-2 rounded-lg bg-purple-500/10">
                  <TrendingUp size={20} className="sm:w-6 sm:h-6" />
                </div>
                <span className="font-medium text-base sm:text-lg">Progreso General</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs sm:text-sm text-gray-400">
                  <span>Completado</span>
                  <span className="text-white font-bold text-sm sm:text-base">{estadisticas.progresoGeneral}%</span>
                </div>
                <div className="w-full h-3 sm:h-4 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                    style={{ width: `${estadisticas.progresoGeneral}%` }}
                  />
                </div>
              </div>

              {/* Posición en Ranking */}
              {estadisticas.perfil?.posicion && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-400">
                      <Award size={18} className="sm:w-5 sm:h-5" />
                      <span className="font-medium text-sm sm:text-base">Posición en Ranking</span>
                    </div>
                    <span className="text-xl sm:text-2xl font-bold text-white">#{estadisticas.perfil.posicion}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Progreso por Categoría */}
            {estadisticas.progresoPorCategoria && estadisticas.progresoPorCategoria.length > 0 && (
              <div className="p-5 sm:p-6 rounded-xl bg-[#111827]/80 border border-cyan-500/30">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-4">Progreso por Categoría</h3>
                <div className="space-y-3">
                  {estadisticas.progresoPorCategoria.map((cat) => (
                    <div 
                      key={cat.categoriaId} 
                      className="flex items-center justify-between p-3 sm:p-4 rounded-lg bg-gray-800/50 gap-3 active:scale-95 transition-transform"
                    >
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                        <div
                          className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: `${cat.color}20`,
                            color: cat.color,
                            border: `1px solid ${cat.color}40`,
                          }}
                        >
                          <span className="text-lg sm:text-xl">{cat.icono || "📚"}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-white text-sm sm:text-base truncate">{cat.nombre}</p>
                          <p className="text-xs text-gray-400">
                            {cat.vecesCompletado > 0 ? `${cat.vecesCompletado}x completado` : "Sin completar"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-base sm:text-lg font-bold" style={{ color: cat.color }}>
                          {cat.mejorPorcentaje || 0}%
                        </p>
                        {cat.completado && (
                          <p className="text-xs text-green-400">✓ Completado</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}