import { useState, useEffect } from "react"
import { Loader2, RefreshCw, Award } from "lucide-react"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

const API_URL = import.meta.env.VITE_API_URL || "https://backendjes.onrender.com"

function getToken() {
  return localStorage.getItem("token")
}

export default function AchievementsModule() {
  const [selectedBadge, setSelectedBadge] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [insignias, setInsignias] = useState([])
  const [estadisticas, setEstadisticas] = useState(null)

  // ==========================
  // 📊 CARGAR LOGROS DEL BACKEND
  // ==========================
  const fetchData = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true)
      else setLoading(true)

      const token = getToken()
      if (!token) {
        toast.error("Sesión no válida")
        return
      }

      // Obtener logros del usuario
      const response = await fetch(`${API_URL}/api/logros/usuario`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await response.json()

      if (data.success) {
        setInsignias(data.data.logros || [])
        setEstadisticas(data.data.estadisticas || null)
        
        if (showToast) {
          toast.success("Logros actualizados", { autoClose: 2000 })
        }
      } else {
        throw new Error(data.error || "Error al cargar logros")
      }

    } catch (error) {
      console.error("Error cargando logros:", error)
      toast.error("Error al cargar los logros")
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

  // Mapeo de iconos de texto a emojis
  const getIconEmoji = (iconName) => {
    const iconMap = {
      Award: "🏆",
      Target: "🎯",
      Database: "🗄️",
      Code: "💻",
      Zap: "⚡",
      Star: "⭐",
      Trophy: "🏆",
      Medal: "🥇",
      Fire: "🔥",
      Shield: "🛡️",
      Crown: "👑",
      Gem: "💎",
      Rocket: "🚀",
      Brain: "🧠",
      Book: "📚",
      Network: "🌐",
    }
    return iconMap[iconName] || "🎯"
  }

  // Estado de carga
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center" style={{ backgroundColor: "#0A0F1F" }}>
        <ToastContainer theme="dark" />
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={48} className="animate-spin" style={{ color: "#00E5FF" }} />
          <p className="text-lg" style={{ color: "#94A3B8" }}>
            Cargando logros...
          </p>
        </div>
      </div>
    )
  }

  const porcentajeFinal = estadisticas ? estadisticas.porcentaje : 0
  const insigniasObtenidas = estadisticas ? estadisticas.obtenidas : 0
  const totalInsignias = estadisticas ? estadisticas.total : insignias.length

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: "#0A0F1F" }}>
      <ToastContainer theme="dark" />

      {/* Header */}
      <div className="relative pt-8 pb-16 px-4 overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "linear-gradient(135deg, #00E5FF 0%, #3B82F6 100%)",
          }}
        />

        <div className="relative max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white text-balance">
              Logros e Insignias
            </h1>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 rounded-lg hover:bg-white/10 transition-all"
              style={{ color: "#00E5FF" }}
              title="Actualizar logros"
            >
              <RefreshCw size={24} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
          <p className="text-sm sm:text-base lg:text-lg max-w-2xl" style={{ color: "#94A3B8" }}>
            Desbloquea insignias digitales completando desafíos y alcanzando metas. Cada logro representa tu dedicación
            y progreso.
          </p>
        </div>

        {/* Barra de progreso */}
        <div className="relative mt-12 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <span className="text-white font-semibold text-sm sm:text-base">Progreso General</span>
            <span className="text-sm" style={{ color: "#00E5FF" }}>
              {insigniasObtenidas} / {totalInsignias}
            </span>
          </div>
          <div
            className="w-full h-3 rounded-full"
            style={{
              backgroundColor: "#111827",
              border: "2px solid #00E5FF",
              boxShadow: "0 0 20px rgba(0, 229, 255, 0.3)",
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${porcentajeFinal}%`,
                backgroundImage: "linear-gradient(90deg, #00E5FF 0%, #3B82F6 100%)",
                boxShadow: "0 0 15px rgba(0, 229, 255, 0.8)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Grid de insignias */}
      {insignias.length > 0 ? (
        <div className="max-w-6xl mx-auto px-4 pb-16">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {insignias.map((insignia) => (
              <button
                key={insignia.id}
                onClick={() => setSelectedBadge(insignia)}
                className={`relative group transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 rounded-lg ${
                  insignia.obtenida
                    ? "cursor-pointer hover:scale-110 hover:shadow-2xl"
                    : "cursor-not-allowed opacity-60 hover:opacity-80"
                }`}
                style={{
                  focusRingColor: insignia.color,
                }}
              >
                {/* Card de insignia */}
                <div
                  className="p-4 sm:p-6 rounded-lg backdrop-blur-sm flex flex-col items-center justify-center aspect-square relative overflow-hidden"
                  style={{
                    backgroundColor: "#111827",
                    border: `2px solid ${insignia.obtenida ? insignia.color : "#1F2937"}`,
                    boxShadow: insignia.obtenida
                      ? `0 0 25px ${insignia.color}40, inset 0 0 20px ${insignia.color}20`
                      : "inset 0 0 15px rgba(0, 0, 0, 0.3)",
                  }}
                >
                  {/* Icono */}
                  <div
                    className={`text-4xl sm:text-5xl mb-2 transition-transform duration-300 ${
                      insignia.obtenida ? "group-hover:scale-125" : ""
                    }`}
                  >
                    {getIconEmoji(insignia.icon)}
                  </div>

                  {/* Nombre */}
                  <h3 className="text-white font-bold text-center text-xs sm:text-sm line-clamp-2">
                    {insignia.nombre}
                  </h3>

                  {/* Badge de obtenida */}
                  {insignia.obtenida && (
                    <div
                      className="absolute top-2 right-2 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white text-lg"
                      style={{ backgroundColor: insignia.color, boxShadow: `0 0 15px ${insignia.color}` }}
                    >
                      ✓
                    </div>
                  )}

                  {/* Barra de progreso para insignias no obtenidas */}
                  {!insignia.obtenida && insignia.progreso !== undefined && insignia.metaProgreso > 0 && (
                    <div className="w-full mt-2 space-y-1">
                      <div className="text-xs text-center" style={{ color: insignia.color }}>
                        {insignia.progreso}/{insignia.metaProgreso}
                      </div>
                      <div className="w-full h-1 rounded-full" style={{ backgroundColor: "#1F2937" }}>
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${(insignia.progreso / insignia.metaProgreso) * 100}%`,
                            backgroundColor: insignia.color,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Label de desbloqueado/bloqueado */}
                <div
                  className="text-center mt-2 text-xs font-semibold"
                  style={{
                    color: insignia.obtenida ? insignia.color : "#6B7280",
                  }}
                >
                  {insignia.obtenida ? "✓ Desbloqueada" : "Bloqueada"}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <Award size={64} className="mx-auto mb-4" style={{ color: "#94A3B8" }} />
          <p className="text-xl" style={{ color: "#94A3B8" }}>
            No hay logros disponibles aún
          </p>
          <p className="text-sm mt-2" style={{ color: "#64748B" }}>
            Completa quizzes para comenzar a desbloquear logros
          </p>
        </div>
      )}

      {/* Modal de detalles */}
      {selectedBadge && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedBadge(null)}
        >
          <div
            className="relative w-full max-w-sm p-8 rounded-lg backdrop-blur-lg"
            style={{
              backgroundColor: "#0A0F1F",
              border: `2px solid ${selectedBadge.color}`,
              boxShadow: `0 0 30px ${selectedBadge.color}80, inset 0 0 20px ${selectedBadge.color}20`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón cerrar */}
            <button
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
              aria-label="Cerrar"
            >
              ✕
            </button>

            {/* Contenido del modal */}
            <div className="flex flex-col items-center text-center">
              <div className="text-6xl sm:text-7xl mb-6">{getIconEmoji(selectedBadge.icon)}</div>

              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">{selectedBadge.nombre}</h2>

              <p className="text-sm text-gray-400 mb-4">{selectedBadge.categoria}</p>

              <p className="text-base sm:text-lg mb-4" style={{ color: selectedBadge.color }}>
                {selectedBadge.descripcion}
              </p>

              {/* Puntos de recompensa */}
              {selectedBadge.puntos > 0 && (
                <div className="mb-6 px-4 py-2 rounded-lg" style={{ backgroundColor: `${selectedBadge.color}20` }}>
                  <span className="text-sm font-semibold" style={{ color: selectedBadge.color }}>
                    +{selectedBadge.puntos} puntos
                  </span>
                </div>
              )}

              {selectedBadge.obtenida ? (
                <div className="space-y-2">
                  <div className="text-white">
                    <span className="font-semibold" style={{ color: selectedBadge.color }}>
                      ✓ Insignia Desbloqueada
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">
                    Obtenida el {new Date(selectedBadge.fechaObtenida).toLocaleDateString("es-ES", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric"
                    })}
                  </p>
                </div>
              ) : (
                <div className="w-full space-y-3">
                  <div className="text-white">
                    <p className="text-sm text-gray-400 mb-2">Progreso</p>
                    <p className="font-semibold" style={{ color: selectedBadge.color }}>
                      {selectedBadge.progreso} / {selectedBadge.metaProgreso}
                    </p>
                  </div>
                  <div
                    className="w-full h-3 rounded-full"
                    style={{ backgroundColor: "#111827", border: `1px solid ${selectedBadge.color}` }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(selectedBadge.progreso / selectedBadge.metaProgreso) * 100}%`,
                        backgroundColor: selectedBadge.color,
                        boxShadow: `0 0 10px ${selectedBadge.color}`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    Te faltan {selectedBadge.metaProgreso - selectedBadge.progreso} más para desbloquear este logro
                  </p>
                </div>
              )}

              <button
                onClick={() => setSelectedBadge(null)}
                className="mt-8 px-6 py-2 rounded-lg font-semibold transition-all duration-300"
                style={{
                  backgroundColor: selectedBadge.color,
                  color: "#0A0F1F",
                  boxShadow: `0 0 20px ${selectedBadge.color}60`,
                  border: `1px solid ${selectedBadge.color}`,
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}