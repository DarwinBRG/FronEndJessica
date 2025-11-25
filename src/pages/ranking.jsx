"use client"

import { useState, useEffect } from "react"
import { TrendingUp, Target, Zap, Loader2, RefreshCw, BarChart3 } from "lucide-react"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

const API_URL = import.meta.env.VITE_API_URL || "https://backendjes.onrender.com"

function getToken() {
  return localStorage.getItem("token")
}

export default function ProgressRankingModule() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [usuarios, setUsuarios] = useState([])
  const [estadisticas, setEstadisticas] = useState(null)
  const [userStats, setUserStats] = useState(null)

  const [activeTab, setActiveTab] = useState("ranking")

  // ==========================
  // 📊 CARGAR DATOS DEL BACKEND
  // ==========================
  const fetchData = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true)
      else setLoading(true)

      const token = getToken()
      if (!token) {
        toast.error("Sesión no válida", { role: "alert" })
        return
      }

      // Cargar datos en paralelo
      const [rankingRes, posicionRes, statsRes, userStatsRes] = await Promise.all([
        fetch(`${API_URL}/api/ranking?limite=10`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/ranking/posicion`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/ranking/estadisticas`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/usuarios/estadisticas`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const rankingData = await rankingRes.json()
      const posicionData = await posicionRes.json()
      const statsData = await statsRes.json()
      const userStatsData = await userStatsRes.json()

      if (rankingData.success && posicionData.success) {
        setUsuarios(rankingData.data)
        setCurrentUser(posicionData.data)
      }

      if (statsData.success) {
        setEstadisticas(statsData.data)
      }

      if (userStatsData.success) {
        setUserStats(userStatsData.data)
      }

      if (showToast) {
        toast.success("Datos actualizados", { autoClose: 2000 })
      }
    } catch (error) {
      console.error("Error cargando ranking:", error)
      toast.error("Error al cargar el ranking", { role: "alert" })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleRefresh = () => {
    fetchData(true)
  }

  const getMedalColor = (posicion) => {
    switch (posicion) {
      case 1:
        return "#FBBF24" // Amarillo cálido
      case 2:
        return "#94A3B8" // Gris plateado
      case 3:
        return "#F97316" // Naranja cobrizo
      default:
        return "#3B82F6" // Azul brillante
    }
  }

  const getMedalEmoji = (posicion) => {
    switch (posicion) {
      case 1:
        return "🥇"
      case 2:
        return "🥈"
      case 3:
        return "🥉"
      default:
        return "⭐"
    }
  }

  if (loading) {
    return (
      <div
        className="min-h-screen bg-gradient-to-b from-[#0A0F1F] via-[#111827] to-[#0A0F1F] flex items-center justify-center px-4"
        style={{ backgroundColor: "#0A0F1F" }}
        role="status"
        aria-live="polite"
      >
        <ToastContainer theme="dark" position="bottom-right" />
        <div className="flex flex-col items-center gap-4 text-center">
          <Loader2 size={48} className="animate-spin" style={{ color: "#00E5FF" }} aria-hidden="true" />
          <p className="text-base md:text-lg font-medium" style={{ color: "#94A3B8" }}>
            Cargando ranking...
          </p>
        </div>
      </div>
    )
  }

  if (!currentUser || !usuarios.length) {
    return (
      <div
        className="min-h-screen bg-gradient-to-b from-[#0A0F1F] via-[#111827] to-[#0A0F1F] flex items-center justify-center p-4"
        style={{ backgroundColor: "#0A0F1F" }}
        role="alert"
        aria-live="assertive"
      >
        <ToastContainer theme="dark" position="bottom-right" />
        <div className="text-center">
          <p className="text-lg md:text-xl mb-6 font-medium" style={{ color: "#94A3B8" }}>
            No se pudo cargar el ranking
          </p>
          <button
            onClick={() => fetchData()}
            className="px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{
              backgroundColor: "#00E5FF",
              color: "#0A0F1F",
              boxShadow: "0 0 15px rgba(0, 229, 255, 0.4)",
            }}
            aria-label="Reintentar carga del ranking"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#0A0F1F] via-[#111827] to-[#0A0F1F] flex flex-col"
      style={{ backgroundColor: "#0A0F1F" }}
    >
      <ToastContainer theme="dark" position="bottom-right" />

      <header className="px-4 pt-4 pb-3 border-b" style={{ borderColor: "#1E293B" }}>
        <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold" style={{ color: "#00E5FF" }}>
            Ranking
          </h1>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-lg hover:bg-white/10 transition-all focus:outline-none focus:ring-2"
            style={{ color: "#00E5FF", borderColor: "#00E5FF" }}
            aria-label="Actualizar datos del ranking"
            aria-busy={refreshing}
          >
            <RefreshCw size={20} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="lg:hidden px-4 pt-3 pb-2 border-b flex gap-2 overflow-x-auto" style={{ borderColor: "#1E293B" }}>
        <button
          onClick={() => setActiveTab("progress")}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === "progress" ? "text-black" : ""
          }`}
          style={{
            backgroundColor: activeTab === "progress" ? "#00E5FF" : "transparent",
            color: activeTab === "progress" ? "#0A0F1F" : "#94A3B8",
          }}
          aria-pressed={activeTab === "progress"}
          aria-label="Ver mi progreso"
        >
          Mi Progreso
        </button>
        <button
          onClick={() => setActiveTab("ranking")}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
            activeTab === "ranking" ? "text-black" : ""
          }`}
          style={{
            backgroundColor: activeTab === "ranking" ? "#10B981" : "transparent",
            color: activeTab === "ranking" ? "#0A0F1F" : "#94A3B8",
          }}
          aria-pressed={activeTab === "ranking"}
          aria-label="Ver ranking general"
        >
          Ranking
        </button>
      </div>

      <main className="flex-1 overflow-hidden px-4 py-4 pb-6">
        <div className="h-full grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-7xl mx-auto">
          <section
            className={`lg:col-span-1 rounded-lg border-2 overflow-hidden flex flex-col transition-all ${
              activeTab === "progress" || window.innerWidth >= 1024 ? "block" : "hidden"
            }`}
            style={{
              backgroundColor: "rgba(17, 24, 39, 0.8)",
              borderColor: "#00E5FF",
              boxShadow: "0 0 15px rgba(0, 229, 255, 0.2)",
            }}
            aria-label="Sección de tu progreso"
          >
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="flex items-center gap-2 mb-4">
                <Target size={20} style={{ color: "#00E5FF" }} aria-hidden="true" />
                <h2 className="text-lg md:text-xl font-bold" style={{ color: "#00E5FF" }}>
                  Tu Progreso
                </h2>
              </div>

              {/* Stats del usuario */}
              <div
                className="grid grid-cols-3 gap-2 mb-4 p-3 rounded-lg"
                style={{ backgroundColor: "rgba(0, 229, 255, 0.05)" }}
              >
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold" style={{ color: "#00E5FF" }}>
                    {currentUser.puntos_totales}
                  </div>
                  <div className="text-xs md:text-sm" style={{ color: "#94A3B8" }}>
                    Puntos
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold" style={{ color: "#FBBF24" }}>
                    #{currentUser.posicion}
                  </div>
                  <div className="text-xs md:text-sm" style={{ color: "#94A3B8" }}>
                    Posición
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold" style={{ color: "#10B981" }}>
                    {currentUser.racha_actual}
                  </div>
                  <div className="text-xs md:text-sm" style={{ color: "#94A3B8" }}>
                    Racha
                  </div>
                </div>
              </div>

              {/* Progreso General */}
              {userStats && (
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm" style={{ color: "#94A3B8" }}>
                      Progreso General
                    </span>
                    <span className="text-sm font-bold" style={{ color: "#10B981" }}>
                      {userStats.progresoGeneral}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: "#1E293B" }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${userStats.progresoGeneral}%`,
                        background: "linear-gradient(90deg, #00E5FF, #10B981)",
                        boxShadow: "0 0 10px rgba(0, 229, 255, 0.6)",
                      }}
                      role="progressbar"
                      aria-valuenow={userStats.progresoGeneral}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Progreso general"
                    />
                  </div>
                </div>
              )}

              {/* Progreso por Categorías */}
              {userStats?.progresoPorCategoria && userStats.progresoPorCategoria.length > 0 && (
                <div className="space-y-2 mb-4">
                  <h3 className="text-sm font-bold mb-2" style={{ color: "#94A3B8" }}>
                    Por Categoría
                  </h3>
                  {userStats.progresoPorCategoria.slice(0, 4).map((cat) => (
                    <div key={cat.categoriaId} className="flex items-center justify-between text-xs">
                      <span style={{ color: "#CBD5E1" }}>{cat.nombre}</span>
                      <span className="font-bold" style={{ color: cat.color }}>
                        {cat.mejorPorcentaje || 0}%
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Estadísticas Globales */}
              {estadisticas && (
                <div className="mt-4 pt-4 border-t" style={{ borderColor: "#1E293B" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 size={16} style={{ color: "#3B82F6" }} aria-hidden="true" />
                    <h3 className="text-sm font-bold" style={{ color: "#3B82F6" }}>
                      Estadísticas Globales
                    </h3>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <p className="font-bold" style={{ color: "#00E5FF" }}>
                        {estadisticas.totalUsuarios}
                      </p>
                      <p style={{ color: "#94A3B8" }}>Usuarios</p>
                    </div>
                    <div>
                      <p className="font-bold" style={{ color: "#10B981" }}>
                        {estadisticas.totalQuizzesCompletados}
                      </p>
                      <p style={{ color: "#94A3B8" }}>Quizzes</p>
                    </div>
                    <div>
                      <p className="font-bold" style={{ color: "#FBBF24" }}>
                        {estadisticas.promedioPuntos}
                      </p>
                      <p style={{ color: "#94A3B8" }}>Promedio</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section
            className={`lg:col-span-2 rounded-lg border-2 overflow-hidden flex flex-col transition-all ${
              activeTab === "ranking" || window.innerWidth >= 1024 ? "block" : "hidden"
            }`}
            style={{
              backgroundColor: "rgba(17, 24, 39, 0.8)",
              borderColor: "#10B981",
              boxShadow: "0 0 15px rgba(16, 185, 129, 0.2)",
            }}
            aria-label="Sección del ranking general"
          >
            <div className="p-4 flex-1 flex flex-col overflow-hidden">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={20} style={{ color: "#10B981" }} aria-hidden="true" />
                <h2 className="text-lg md:text-xl font-bold" style={{ color: "#10B981" }}>
                  Ranking General
                </h2>
              </div>

              {/* Header de tabla */}
              <div
                className="grid grid-cols-12 gap-2 pb-2 mb-2 border-b text-xs font-bold"
                style={{ borderColor: "#1E293B" }}
              >
                <div className="col-span-1" style={{ color: "#94A3B8" }}>
                  Pos
                </div>
                <div className="col-span-5 md:col-span-6" style={{ color: "#94A3B8" }}>
                  Usuario
                </div>
                <div className="col-span-3 md:col-span-3" style={{ color: "#94A3B8" }}>
                  Puntos
                </div>
                <div className="col-span-3 md:col-span-2 hidden sm:block" style={{ color: "#94A3B8" }}>
                  Racha
                </div>
              </div>

              {/* Filas scrolleables */}
              <div className="flex-1 overflow-y-auto space-y-1.5 pr-2">
                {usuarios.map((usuario) => {
                  const esUsuarioActual = usuario.id === currentUser.id
                  return (
                    <div
                      key={usuario.id}
                      className="grid grid-cols-12 gap-2 p-2 md:p-3 rounded-lg border items-center transition-all duration-300"
                      style={{
                        backgroundColor: esUsuarioActual ? "rgba(0, 229, 255, 0.1)" : "rgba(17, 24, 39, 0.5)",
                        borderColor: esUsuarioActual ? "#00E5FF" : "#1E293B",
                        boxShadow: esUsuarioActual ? "0 0 10px rgba(0, 229, 255, 0.2)" : "none",
                      }}
                      role="row"
                      aria-label={`${usuario.nombre} en posición ${usuario.posicion} con ${usuario.puntos} puntos`}
                    >
                      <div className="col-span-1 flex items-center justify-center">
                        <span
                          className="text-base md:text-lg font-bold"
                          style={{ color: getMedalColor(usuario.posicion) }}
                          aria-hidden="true"
                        >
                          {getMedalEmoji(usuario.posicion)}
                        </span>
                      </div>
                      <div className="col-span-5 md:col-span-6 flex items-center gap-2 min-w-0">
                        <div
                          className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-xs md:text-sm font-bold flex-shrink-0"
                          style={{
                            backgroundColor: usuario.avatarColor + "33",
                            color: usuario.avatarColor,
                            border: `2px solid ${usuario.avatarColor}`,
                          }}
                          aria-hidden="true"
                        >
                          {usuario.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-sm md:text-base font-bold truncate"
                            style={{ color: esUsuarioActual ? "#00E5FF" : "#E2E8F0" }}
                          >
                            {usuario.nombre}
                            {esUsuarioActual && <span className="sr-only"> (Eres tú)</span>}
                            {esUsuarioActual && " 📍"}
                          </p>
                          <p className="text-xs truncate" style={{ color: "#64748B" }}>
                            {usuario.nivel}
                          </p>
                        </div>
                      </div>
                      <div className="col-span-3 md:col-span-3">
                        <p className="text-sm md:text-base font-bold" style={{ color: "#3B82F6" }}>
                          {usuario.puntos}
                        </p>
                      </div>
                      <div
                        className="col-span-3 md:col-span-2 hidden sm:flex items-center gap-1"
                        style={{ color: "#FBBF24" }}
                      >
                        <Zap size={14} aria-hidden="true" />
                        <span className="text-sm font-bold">{usuario.racha}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
