import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Code, Database, Network, BarChart3, Settings, ChevronRight, Zap, X, Loader2 } from "lucide-react"

// Mapeo de iconos - debe coincidir con el campo "icono" en tu BD
const iconMap = {
  code: Code,
  database: Database,
  network: Network,
  "bar-chart": BarChart3,
  chart: BarChart3,
  settings: Settings,
  // Agrega más según necesites
}

const MenuCaminos = () => {
  const navigate = useNavigate()
  const [focusedId, setFocusedId] = useState(null)
  const [caminos, setCaminos] = useState([])
  const [conexiones, setConexiones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isMobile, setIsMobile] = useState(false)

  // URL base de tu API
  const API_URL = import.meta.env.VITE_API_URL || "https://backendjes.onrender.com"

  // Detectar si es móvil
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch(`${API_URL}/api/categorias/mapa`)
        
        if (!response.ok) {
          throw new Error("Error al cargar las categorías")
        }
        
        const result = await response.json()
        
        if (result.success) {
          // Transformar datos de la BD al formato del componente
          const categoriasFormateadas = result.data.categorias.map((cat) => ({
            id: cat.id,
            nombre: cat.nombre,
            descripcion: cat.descripcion,
            icon: iconMap[cat.icono] || Code,
            ruta: `/quiz/${cat.ruta}`,
            pos: { x: cat.posicion_x, y: cat.posicion_y },
            dificultad: cat.dificultad,
            color: cat.color || "#00E5FF",
            gradient: cat.gradiente || "from-cyan-500/20 to-blue-500/20",
            puntos: cat.puntos_recompensa,
          }))
          
          setCaminos(categoriasFormateadas)
          setConexiones(result.data.conexiones || [])
        } else {
          throw new Error(result.error || "Error desconocido")
        }
      } catch (err) {
        console.error("Error fetching categorías:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [API_URL])

  const isActive = focusedId !== null
  const activeCamino = caminos.find((c) => c.id === focusedId)

  const handleKeyDown = (e, camino) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setFocusedId(camino.id)
    }
  }

  const handleNavigation = (ruta) => {
    navigate(ruta)
  }

  // Función para generar líneas SVG desde las conexiones de la BD
  const renderConexiones = () => {
    return conexiones.map((conexion, index) => {
      const origen = caminos.find((c) => c.id === conexion.categoria_origen_id)
      const destino = caminos.find((c) => c.id === conexion.categoria_destino_id)
      
      if (!origen || !destino) return null
      
      return (
        <line
          key={`conexion-${index}`}
          x1={origen.pos.x}
          y1={origen.pos.y}
          x2={destino.pos.x}
          y2={destino.pos.y}
          stroke="url(#lineGradient)"
          strokeWidth="2.5"
          filter="url(#glow)"
          strokeDasharray={conexion.es_requisito ? "0" : "8 4"}
        />
      )
    })
  }

  // Estado de carga
  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center"
        style={{ backgroundColor: "#0A0F1F" }}
      >
        <Loader2 size={48} className="animate-spin" style={{ color: "#00E5FF" }} />
        <p className="mt-4 text-sm sm:text-lg px-4 text-center" style={{ color: "#94A3B8" }}>
          Cargando mapa de aprendizaje...
        </p>
      </div>
    )
  }

  // Estado de error
  if (error) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-4"
        style={{ backgroundColor: "#0A0F1F" }}
      >
        <div
          className="p-5 sm:p-6 rounded-xl text-center max-w-md w-full"
          style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid #EF4444" }}
        >
          <X size={40} className="sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4" style={{ color: "#EF4444" }} />
          <h2 className="text-lg sm:text-xl font-bold mb-2" style={{ color: "#EF4444" }}>
            Error al cargar
          </h2>
          <p className="text-sm sm:text-base" style={{ color: "#94A3B8" }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 rounded-lg font-medium text-sm sm:text-base"
            style={{ backgroundColor: "#EF4444", color: "#fff" }}
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  // Sin categorías
  if (caminos.length === 0) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-4"
        style={{ backgroundColor: "#0A0F1F" }}
      >
        <p className="text-sm sm:text-base" style={{ color: "#94A3B8" }}>No hay categorías disponibles</p>
      </div>
    )
  }

  // Vista móvil: Lista vertical
  if (isMobile) {
    return (
      <div
        className="min-h-screen pt-4 pb-20 px-4"
        style={{ backgroundColor: "#0A0F1F" }}
        role="main"
        aria-label="Mapa de aprendizaje del sistema"
      >
        {/* Header móvil */}
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center gap-1.5 mb-2 px-3 py-1.5 rounded-full"
            style={{ backgroundColor: "rgba(0, 229, 255, 0.1)", border: "1px solid rgba(0, 229, 255, 0.3)" }}
          >
            <Zap size={14} style={{ color: "#00E5FF" }} />
            <span className="text-[10px] font-medium" style={{ color: "#00E5FF" }}>
              Sistema de Aprendizaje
            </span>
          </div>
          <h1 className="text-2xl font-bold mb-2 tracking-tight" style={{ color: "#00E5FF" }}>
            Mapa de Aprendizaje
          </h1>
          <p className="text-xs px-2" style={{ color: "#94A3B8" }}>
            Selecciona un tema para comenzar
          </p>
        </div>

        {/* Lista de categorías en móvil */}
        <div className="space-y-3 max-w-md mx-auto">
          {caminos.map((camino) => {
            const IconComponent = camino.icon
            return (
              <button
                key={camino.id}
                onClick={() => setFocusedId(camino.id)}
                className="w-full rounded-xl p-4 flex items-center gap-4 transition-all active:scale-95"
                style={{
                  background: `linear-gradient(135deg, ${camino.color}1A, ${camino.color}0D)`,
                  border: `1.5px solid ${camino.color}60`,
                  boxShadow: `0 0 20px ${camino.color}33`,
                }}
              >
                <div
                  className="p-3 rounded-lg flex-shrink-0"
                  style={{
                    backgroundColor: `${camino.color}20`,
                    border: `1px solid ${camino.color}40`,
                  }}
                >
                  <IconComponent
                    size={32}
                    style={{ color: camino.color }}
                  />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-sm font-bold mb-1" style={{ color: camino.color }}>
                    {camino.nombre}
                  </h3>
                  <p className="text-xs line-clamp-2" style={{ color: "#94A3B8" }}>
                    {camino.descripcion}
                  </p>
                  <div className="flex gap-3 mt-2 text-[10px]">
                    <span style={{ color: "#FBBF24" }}>{camino.dificultad}</span>
                    <span style={{ color: "#10B981" }}>+{camino.puntos} pts</span>
                  </div>
                </div>
                <ChevronRight size={20} style={{ color: camino.color }} />
              </button>
            )
          })}
        </div>

        {/* Modal para móvil */}
        {isActive && activeCamino && (
          <>
            <div
              className="fixed inset-0 bg-black/70 z-10"
              onClick={() => setFocusedId(null)}
              style={{ backdropFilter: "blur(10px)" }}
            />
            <div
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 rounded-xl p-5 w-[90%] max-w-sm max-h-[85vh] overflow-y-auto"
              style={{
                backgroundColor: "rgba(10, 15, 31, 0.98)",
                border: `2px solid ${activeCamino.color}`,
                boxShadow: `0 0 40px ${activeCamino.color}66`,
              }}
            >
              <button
                onClick={() => setFocusedId(null)}
                className="absolute top-3 right-3 p-1"
                aria-label="Cerrar"
              >
                <X size={20} style={{ color: activeCamino.color }} />
              </button>

              <div className="flex justify-center mb-4">
                <div
                  className="p-3 rounded-xl"
                  style={{
                    backgroundColor: `${activeCamino.color}15`,
                    border: `1.5px solid ${activeCamino.color}40`,
                  }}
                >
                  {(() => {
                    const IconComponent = activeCamino.icon
                    return <IconComponent size={40} style={{ color: activeCamino.color }} />
                  })()}
                </div>
              </div>

              <h2 className="text-xl font-bold mb-2 text-center" style={{ color: activeCamino.color }}>
                {activeCamino.nombre}
              </h2>

              <p className="text-sm text-center mb-4 leading-relaxed" style={{ color: "#CBD5E1" }}>
                {activeCamino.descripcion}
              </p>

              <div className="space-y-2 mb-6 p-3 rounded-lg" style={{ backgroundColor: `${activeCamino.color}08` }}>
                <div className="flex justify-between items-center">
                  <span style={{ color: "#94A3B8" }} className="text-xs">Dificultad:</span>
                  <span className="text-xs font-semibold" style={{ color: "#FBBF24" }}>
                    {activeCamino.dificultad}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span style={{ color: "#94A3B8" }} className="text-xs">Recompensa:</span>
                  <span className="text-xs font-semibold" style={{ color: "#10B981" }}>
                    {activeCamino.puntos} puntos
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleNavigation(activeCamino.ruta)}
                className="w-full px-5 py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all text-sm"
                style={{
                  backgroundColor: activeCamino.color,
                  color: "#0A0F1F",
                  boxShadow: `0 0 30px ${activeCamino.color}66`,
                }}
              >
                Iniciar Cuestionario
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    )
  }

  // Vista PC: Mapa visual
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start pt-8 pb-28 px-8 relative overflow-hidden"
      style={{ backgroundColor: "#0A0F1F" }}
      role="main"
      aria-label="Mapa de aprendizaje del sistema"
    >
      {/* Overlay cuando hay modal activo */}
      {isActive && (
        <div
          className="fixed inset-0 bg-black/70 z-10 pointer-events-auto cursor-pointer"
          onClick={() => setFocusedId(null)}
          style={{ backdropFilter: "blur(10px)" }}
          aria-hidden="true"
        />
      )}

      {/* Modal de categoría seleccionada */}
      {isActive && activeCamino && (
        <div
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 rounded-2xl p-10 max-w-md w-11/12"
          style={{
            backgroundColor: "rgba(10, 15, 31, 0.95)",
            border: `2px solid ${activeCamino.color}`,
            boxShadow: `0 0 40px ${activeCamino.color}66, inset 0 0 30px ${activeCamino.color}11`,
            backdropFilter: "blur(20px)",
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <button
            onClick={() => setFocusedId(null)}
            className="absolute top-4 right-4 hover:scale-110 transition-transform p-1"
            aria-label="Cerrar modal"
          >
            <X size={24} style={{ color: activeCamino.color }} />
          </button>

          {(() => {
            const IconComponent = activeCamino.icon
            return (
              <div className="flex justify-center mb-6">
                <div
                  className="p-4 rounded-2xl"
                  style={{
                    backgroundColor: `${activeCamino.color}15`,
                    border: `1.5px solid ${activeCamino.color}40`,
                  }}
                >
                  <IconComponent
                    size={56}
                    style={{
                      color: activeCamino.color,
                      filter: `drop-shadow(0 0 20px ${activeCamino.color})`,
                    }}
                  />
                </div>
              </div>
            )
          })()}

          <h2
            id="modal-title"
            className="text-3xl font-bold mb-3 text-center"
            style={{ color: activeCamino.color }}
          >
            {activeCamino.nombre}
          </h2>

          <p className="text-base text-center mb-6 leading-relaxed" style={{ color: "#CBD5E1" }}>
            {activeCamino.descripcion}
          </p>

          <div className="space-y-3 mb-8 p-4 rounded-lg" style={{ backgroundColor: `${activeCamino.color}08` }}>
            <div className="flex justify-between items-center">
              <span style={{ color: "#94A3B8" }} className="text-sm">Dificultad:</span>
              <span className="text-sm font-semibold" style={{ color: "#FBBF24" }}>
                {activeCamino.dificultad}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: "#94A3B8" }} className="text-sm">Recompensa:</span>
              <span className="text-sm font-semibold" style={{ color: "#10B981" }}>
                {activeCamino.puntos} puntos
              </span>
            </div>
          </div>

          <button
            onClick={() => handleNavigation(activeCamino.ruta)}
            className="w-full px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:scale-105 transition-all text-base"
            style={{
              backgroundColor: activeCamino.color,
              color: "#0A0F1F",
              boxShadow: `0 0 30px ${activeCamino.color}66`,
            }}
          >
            Iniciar Cuestionario
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Contenido principal cuando no hay modal */}
      {!isActive && (
        <>
          {/* Header */}
          <div className="text-center mb-16 z-10 w-full">
            <div
              className="inline-flex items-center gap-2 mb-3 px-4 py-2 rounded-full"
              style={{ backgroundColor: "rgba(0, 229, 255, 0.1)", border: "1px solid rgba(0, 229, 255, 0.3)" }}
            >
              <Zap size={16} style={{ color: "#00E5FF" }} />
              <span className="text-sm font-medium" style={{ color: "#00E5FF" }}>
                Sistema de Aprendizaje Gamificado
              </span>
            </div>
            <h1 className="text-6xl font-bold mb-3 tracking-tight" style={{ color: "#00E5FF" }}>
              Mapa de Aprendizaje
            </h1>
            <p className="text-base max-w-xl mx-auto" style={{ color: "#94A3B8" }}>
              Selecciona un tema para comenzar tu aventura de aprendizaje
            </p>
          </div>

          {/* Mapa con nodos y conexiones */}
          <div
            className="relative w-full max-w-5xl mx-auto"
            role="region"
            style={{ minHeight: "500px", height: "65vh", maxHeight: "700px" }}
          >
            {/* SVG para las conexiones */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
              <defs>
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.4" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {renderConexiones()}
            </svg>

            {/* Nodos de categorías */}
            {caminos.map((camino) => {
              const IconComponent = camino.icon
              return (
                <div
                  key={camino.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{ left: camino.pos.x, top: camino.pos.y }}
                >
                  <button
                    onClick={() => setFocusedId(camino.id)}
                    onKeyDown={(e) => handleKeyDown(e, camino)}
                    className="relative group focus:outline-none transition-all duration-300 rounded-2xl flex flex-col items-center justify-center p-5 hover:scale-110"
                    style={{
                      width: "110px",
                      height: "130px",
                      background: `linear-gradient(135deg, ${camino.color}1A, ${camino.color}0D)`,
                      border: `2px solid ${camino.color}60`,
                      boxShadow: `0 0 25px ${camino.color}33, inset 0 0 20px ${camino.color}08`,
                      backdropFilter: "blur(10px)",
                    }}
                    aria-label={`${camino.nombre}. ${camino.dificultad}. Haz clic para ver más.`}
                  >
                    <IconComponent
                      size={42}
                      style={{ color: camino.color, filter: `drop-shadow(0 0 10px ${camino.color})` }}
                    />
                    <div className="text-xs font-semibold mt-2 text-center leading-tight px-1" style={{ color: camino.color }}>
                      {camino.nombre}
                    </div>
                  </button>
                </div>
              )
            })}
          </div>

          {/* Footer */}

        </>
      )}
    </div>
  )
}

export default MenuCaminos