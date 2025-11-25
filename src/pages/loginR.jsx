import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

const API_URL = "https://backendjes.onrender.com/api"

export default function LoginNeon() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    nombre: "",
  })
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isLogin) {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        })

        const data = await res.json()

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Error al iniciar sesión")
        }

        localStorage.setItem("token", data.session.access_token)
        localStorage.setItem("user", JSON.stringify(data.user))

        toast.success("¡Inicio de sesión exitoso!", {
          position: "top-right",
          autoClose: 2000,
          onClose: () => navigate("/menu")
        })

      } else {
        const res = await fetch(`${API_URL}/auth/registro`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            nombre: formData.nombre,
          }),
        })

        const data = await res.json()

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Error al registrarse")
        }

        toast.success("¡Registro exitoso! Revisa tu correo para confirmar tu cuenta.", {
          position: "top-right",
          autoClose: 3000,
        })
        setIsLogin(true)
        setFormData({ email: "", password: "", nombre: "" })
      }
    } catch (error) {
      toast.error(error.message, {
        position: "top-right",
        autoClose: 4000,
      })
    } finally {
      setLoading(false)
    }
  }

  const rotatingBorderStyles = `
    @keyframes borderGlow {
      0% { background: linear-gradient(90deg, #3B82F6, #00E5FF, #3B82F6); background-position: 0% center; }
      50% { background: linear-gradient(90deg, #00E5FF, #3B82F6, #00E5FF); background-position: 100% center; }
      100% { background: linear-gradient(90deg, #3B82F6, #00E5FF, #3B82F6); background-position: 0% center; }
    }
    .rotating-border { background-size: 200% 100%; animation: borderGlow 4s ease-in-out infinite; }
  `

  return (
    <>
      <style>{rotatingBorderStyles}</style>
      <ToastContainer theme="dark" />
      <div className="flex items-center justify-center min-h-screen w-full px-4 py-8 md:py-0" style={{ backgroundColor: "#0A0F1F" }}>
        <div className="w-full max-w-md md:max-w-lg">
          <div className="rotating-border rounded-2xl md:rounded-3xl m-0 md:m-4 p-1 md:p-[2px]" style={{ boxShadow: "0 0 30px rgba(0, 229, 255, 0.5), 0 0 60px rgba(59, 130, 246, 0.3)" }}>
            <div className="rounded-2xl md:rounded-3xl shadow-lg p-6 md:p-10 m-1 md:m-2" style={{ backgroundColor: "#111827" }}>
              <h1 className="pt-4 md:pt-8 pb-4 md:pb-6 font-bold text-3xl md:text-4xl lg:text-5xl text-center cursor-default" style={{ color: "#00E5FF" }}>
                {isLogin ? "INICIAR SESIÓN" : "REGISTRARSE"}
              </h1>

              <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
                {!isLogin && (
                  <div>
                    <label className="mb-2 text-sm md:text-lg block" style={{ color: "#3B82F6" }}>Nombre Completo</label>
                    <input type="text" name="nombre" placeholder="Nombre completo" value={formData.nombre} onChange={handleChange} required
                      className="border shadow-md placeholder:text-xs md:placeholder:text-base focus:scale-105 ease-in-out duration-300 rounded-lg w-full p-2 md:p-3 transition-all text-sm md:text-base"
                      style={{ backgroundColor: "#0A0F1F", color: "#00E5FF", borderColor: "#00E5FF" }} />
                  </div>
                )}

                <div>
                  <label className="mb-2 text-sm md:text-lg block" style={{ color: "#3B82F6" }}>Correo Electrónico</label>
                  <input type="email" name="email" placeholder="correo@ejemplo.com" value={formData.email} onChange={handleChange} required
                    className="border shadow-md placeholder:text-xs md:placeholder:text-base focus:scale-105 ease-in-out duration-300 rounded-lg w-full p-2 md:p-3 transition-all text-sm md:text-base"
                    style={{ backgroundColor: "#0A0F1F", color: "#00E5FF", borderColor: "#00E5FF" }} />
                </div>

                <div>
                  <label className="mb-2 text-sm md:text-lg block" style={{ color: "#3B82F6" }}>Contraseña</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} name="password" placeholder="Contraseña" value={formData.password} onChange={handleChange} required
                      className="border shadow-md placeholder:text-xs md:placeholder:text-base focus:scale-105 ease-in-out duration-300 rounded-lg w-full p-2 md:p-3 pr-10 transition-all text-sm md:text-base"
                      style={{ backgroundColor: "#0A0F1F", color: "#00E5FF", borderColor: "#00E5FF" }} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 transition-all duration-200 hover:scale-110"
                      style={{ color: "#00E5FF" }}>
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <span className="group text-xs md:text-sm transition-all duration-100 ease-in-out cursor-pointer inline-block">

                  </span>
                )}

                <button type="submit" disabled={loading}
                  className="shadow-lg mt-4 md:mt-6 p-2 md:p-3 text-white rounded-lg w-full font-bold text-sm md:text-lg transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{ background: "linear-gradient(135deg, #00E5FF 0%, #3B82F6 100%)", boxShadow: "0 0 20px rgba(0, 229, 255, 0.4)" }}>
                  {loading ? "Cargando..." : (isLogin ? "INICIAR SESIÓN" : "REGISTRARSE")}
                </button>
              </form>

              <div className="flex flex-col mt-4 md:mt-6 items-center justify-center text-xs md:text-sm">
                <h3 style={{ color: "#3B82F6" }}>
                  {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
                  <span className="group transition-all duration-100 ease-in-out cursor-pointer font-semibold" onClick={() => setIsLogin(!isLogin)} style={{ color: "#00E5FF" }}>
                    <span className="bg-left-bottom bg-gradient-to-r bg-[length:0%_2px] bg-no-repeat group-hover:bg-[length:100%_2px] transition-all duration-500 ease-out"
                      style={{ backgroundImage: "linear-gradient(to right, #00E5FF, #00E5FF)" }}>
                      {isLogin ? "Regístrate" : "Inicia sesión"}
                    </span>
                  </span>
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}