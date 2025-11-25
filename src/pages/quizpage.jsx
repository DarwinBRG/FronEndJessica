import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ChevronRight, Trophy, Target, Zap, Loader2, ArrowLeft, X } from "lucide-react"

const API_URL = import.meta.env.VITE_API_URL || "https://backendjes.onrender.com"

const QuizPage = () => {
  const { ruta } = useParams() // 👈 Obtiene la ruta de la URL (ej: "programacion")
  const navigate = useNavigate()

  // Estados
  const [view, setView] = useState("loading") // loading | quiz | results | error
  const [quizData, setQuizData] = useState(null)
  const [intentoId, setIntentoId] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [startTime, setStartTime] = useState(null)
  const [questionStartTime, setQuestionStartTime] = useState(null)
  const [error, setError] = useState(null)

  // Obtener token
  const getToken = () => localStorage.getItem("token")

  // 1️⃣ Cargar quiz al montar el componente
  useEffect(() => {
    const initQuiz = async () => {
      try {
        // Obtener quiz por ruta
        const res = await fetch(`${API_URL}/api/quiz/${ruta}`)
        const data = await res.json()

        if (!data.success || !data.data?.preguntas?.length) {
          throw new Error(data.message || "No se encontraron preguntas para esta categoría")
        }

        setQuizData(data.data)

        // Iniciar intento
        const intentoRes = await fetch(`${API_URL}/api/quiz/iniciar`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${getToken()}`
          },
          body: JSON.stringify({
            cuestionario_id: data.data.id,
            total_preguntas: data.data.preguntas.length
          })
        })
        
        const intentoData = await intentoRes.json()
        if (intentoData.success) {
          setIntentoId(intentoData.data.id)
        }

        setStartTime(Date.now())
        setQuestionStartTime(Date.now())
        setView("quiz")

      } catch (err) {
        console.error("Error iniciando quiz:", err)
        setError(err.message)
        setView("error")
      }
    }

    initQuiz()
  }, [ruta])

  // 2️⃣ Guardar respuesta en backend
  const guardarRespuesta = async (preguntaId, opcionId, tiempoRespuesta) => {
    if (!intentoId) return
    try {
      await fetch(`${API_URL}/api/quiz/respuesta`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          intento_id: intentoId,
          pregunta_id: preguntaId,
          opcion_id: opcionId,
          tiempo_respuesta: tiempoRespuesta
        })
      })
    } catch (err) {
      console.error("Error guardando respuesta:", err)
    }
  }

  // 3️⃣ Finalizar intento
  const finalizarIntento = async (finalScore) => {
    if (!intentoId || !quizData) return
    const tiempoEmpleado = Math.round((Date.now() - startTime) / 1000)
    const porcentaje = Math.round((finalScore / quizData.preguntas.length) * 100)
    
    try {
      await fetch(`${API_URL}/api/quiz/finalizar/${intentoId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          puntuacion: porcentaje,
          respuestas_correctas: finalScore,
          tiempo_empleado: tiempoEmpleado
        })
      })
    } catch (err) {
      console.error("Error finalizando intento:", err)
    }
  }

  // Manejar click en respuesta
  const handleAnswerClick = async (opcion, index) => {
    if (answered) return

    setSelectedAnswer(index)
    setAnswered(true)

    const pregunta = quizData.preguntas[currentQuestion]
    const tiempoRespuesta = Math.round((Date.now() - questionStartTime) / 1000)

    if (opcion.es_correcta) {
      setScore(s => s + 1)
    }

    await guardarRespuesta(pregunta.id, opcion.id, tiempoRespuesta)
  }

  // Siguiente pregunta
  const handleNextQuestion = async () => {
    const isLastQuestion = currentQuestion >= quizData.preguntas.length - 1
    
    if (isLastQuestion) {
      // Calcular score final (incluyendo la pregunta actual si es correcta)
      const currentOption = quizData.preguntas[currentQuestion].opciones[selectedAnswer]
      const finalScore = currentOption?.es_correcta ? score : score
      await finalizarIntento(finalScore)
      setView("results")
    } else {
      setCurrentQuestion(c => c + 1)
      setSelectedAnswer(null)
      setAnswered(false)
      setQuestionStartTime(Date.now())
    }
  }

  // Reiniciar quiz
  const handleRestart = () => {
    setCurrentQuestion(0)
    setScore(0)
    setSelectedAnswer(null)
    setAnswered(false)
    setView("loading")
    // Re-trigger useEffect
    window.location.reload()
  }

  const percentage = quizData ? Math.round((score / quizData.preguntas.length) * 100) : 0

  // --- ESTILOS ---
  const styles = `
    .neon-border { background: linear-gradient(90deg, transparent, #00E5FF, #3B82F6, transparent) 0% center / 200% 100%; animation: borderGlow 3s ease-in-out infinite; padding: 2px; border-radius: 12px; }
    @keyframes borderGlow { 0% { background-position: 0% center; } 100% { background-position: 200% center; } }
    .neon-card { background: linear-gradient(135deg, rgba(17, 24, 39, 0.8), rgba(10, 15, 31, 0.6)); border: 1px solid rgba(0, 229, 255, 0.2); box-shadow: inset 0 0 20px rgba(0, 229, 255, 0.1), 0 0 20px rgba(0, 229, 255, 0.15); border-radius: 12px; }
    .option-btn { background: linear-gradient(135deg, rgba(17, 24, 39, 0.6), rgba(10, 15, 31, 0.4)); border: 2px solid rgba(0, 229, 255, 0.2); transition: all 0.3s ease; cursor: pointer; }
    .option-btn:hover:not(:disabled) { border-color: rgba(0, 229, 255, 0.6); box-shadow: 0 0 15px rgba(0, 229, 255, 0.3); }
    .option-btn.correct { background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(10, 15, 31, 0.4)); border-color: rgba(16, 185, 129, 0.8); box-shadow: 0 0 25px rgba(16, 185, 129, 0.4); }
    .option-btn.incorrect { background: linear-gradient(135deg, rgba(244, 63, 94, 0.2), rgba(10, 15, 31, 0.4)); border-color: rgba(244, 63, 94, 0.8); box-shadow: 0 0 25px rgba(244, 63, 94, 0.4); }
    .neon-button { background: linear-gradient(135deg, #00E5FF, #3B82F6); color: #0A0F1F; font-weight: 600; box-shadow: 0 0 20px rgba(0, 229, 255, 0.3); transition: all 0.3s; }
    .neon-button:hover { box-shadow: 0 0 40px rgba(0, 229, 255, 0.6); transform: translateY(-2px); }
    .score-display { background: linear-gradient(135deg, rgba(0, 229, 255, 0.1), rgba(59, 130, 246, 0.1)); border: 1px solid rgba(0, 229, 255, 0.3); }
  `

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <style>{styles}</style>

      {/* LOADING */}
      {view === "loading" && (
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: "#00E5FF" }} />
          <p style={{ color: "#94A3B8" }}>Cargando quiz...</p>
        </div>
      )}

      {/* ERROR */}
      {view === "error" && (
        <div className="neon-card p-8 max-w-md text-center">
          <X className="w-16 h-16 mx-auto mb-4" style={{ color: "#EF4444" }} />
          <h2 className="text-xl font-bold mb-2" style={{ color: "#EF4444" }}>Error</h2>
          <p className="mb-6" style={{ color: "#94A3B8" }}>{error}</p>
          <button onClick={() => navigate("/menu")} className="neon-button px-6 py-3 rounded-lg">
            Volver al Menú
          </button>
        </div>
      )}

      {/* QUIZ */}
      {view === "quiz" && quizData && (
        <div className="neon-border w-full max-w-2xl">
          <div className="neon-card p-6 md:p-10">
            {/* Header */}
            <button onClick={() => navigate("/menu")} className="flex items-center gap-2 mb-4 text-sm hover:opacity-80" style={{ color: "#3B82F6" }}>
              <ArrowLeft className="w-4 h-4" /> Volver al menú
            </button>

            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5" style={{ color: "#00E5FF" }} />
                  <h2 className="text-xl md:text-2xl font-bold" style={{ color: "#00E5FF" }}>
                    {quizData.categoria || quizData.titulo}
                  </h2>
                </div>
                <span className="text-sm" style={{ color: "#3B82F6" }}>
                  {currentQuestion + 1}/{quizData.preguntas.length}
                </span>
              </div>
              
              {/* Progress bar */}
              <div className="w-full h-1 rounded-full" style={{ background: "rgba(0,229,255,0.2)" }}>
                <div 
                  className="h-full rounded-full transition-all duration-300" 
                  style={{ 
                    width: `${((currentQuestion + 1) / quizData.preguntas.length) * 100}%`, 
                    background: "linear-gradient(90deg, #10B981, #00E5FF, #3B82F6)",
                    boxShadow: "0 0 10px rgba(0, 229, 255, 0.5)" 
                  }} 
                />
              </div>
            </div>

            {/* Pregunta */}
            <div className="mb-8">
              <h3 className="text-lg md:text-xl font-semibold mb-6" style={{ color: "#FFFFFF" }}>
                {quizData.preguntas[currentQuestion].texto_pregunta}
              </h3>

              {/* Opciones */}
              <div className="space-y-3">
                {quizData.preguntas[currentQuestion].opciones.map((opcion, index) => {
                  let btnClass = "option-btn"
                  if (answered) {
                    if (opcion.es_correcta) btnClass += " correct"
                    else if (selectedAnswer === index) btnClass += " incorrect"
                  }
                  
                  return (
                    <button
                      key={opcion.id}
                      onClick={() => handleAnswerClick(opcion, index)}
                      disabled={answered}
                      className={`${btnClass} w-full p-4 rounded-lg text-left`}
                    >
                      <span style={{ color: "#FFFFFF" }} className="font-medium">
                        {opcion.texto_opcion}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Feedback */}
              {answered && (
                <div className={`mt-6 p-4 rounded-lg text-center font-semibold ${
                  quizData.preguntas[currentQuestion].opciones[selectedAnswer]?.es_correcta 
                    ? "bg-green-500/20 text-green-400 border border-green-500/50" 
                    : "bg-red-500/20 text-red-400 border border-red-500/50"
                }`}>
                  {quizData.preguntas[currentQuestion].opciones[selectedAnswer]?.es_correcta 
                    ? "¡Correcto! +1 Punto" 
                    : "Incorrecto"}
                </div>
              )}
            </div>

            {/* Botón siguiente */}
            {answered && (
              <button onClick={handleNextQuestion} className="neon-button w-full py-3 rounded-lg flex items-center justify-center gap-2">
                {currentQuestion === quizData.preguntas.length - 1 ? "Ver Resultados" : "Siguiente"}
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* RESULTADOS */}
      {view === "results" && quizData && (
        <div className="neon-border w-full max-w-2xl">
          <div className="neon-card p-6 md:p-10">
            <div className="text-center mb-8">
              <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: "#FBBF24" }} />
              <h2 className="text-2xl md:text-4xl font-bold mb-2" style={{ color: "#00E5FF" }}>
                ¡Completado!
              </h2>
              <p style={{ color: "#3B82F6" }}>{quizData.categoria || quizData.titulo}</p>
            </div>

            <div className="score-display p-6 rounded-lg mb-8 text-center">
              <p className="text-sm mb-2" style={{ color: "#00E5FF" }}>Puntuación</p>
              <div className="text-5xl font-bold mb-4" style={{ color: "#00E5FF" }}>
                {score}/{quizData.preguntas.length}
              </div>
              <div className="flex items-center justify-center gap-2 mb-4">
                <Zap className="w-5 h-5" style={{ color: "#FBBF24" }} />
                <p className="text-2xl font-bold" style={{ color: "#10B981" }}>{percentage}%</p>
              </div>
              <p className="text-sm" style={{ color: "#9CA3AF" }}>
                {percentage >= 80 ? "¡Excelente!" : percentage >= 60 ? "Muy bien" : "Sigue practicando"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={handleRestart} className="neon-button py-3 rounded-lg">
                Reintentar
              </button>
              <button 
                onClick={() => navigate("/menu")} 
                className="py-3 rounded-lg border-2 font-semibold transition-all hover:bg-blue-500/10"
                style={{ borderColor: "#3B82F6", color: "#3B82F6" }}
              >
                Volver al Menú
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuizPage