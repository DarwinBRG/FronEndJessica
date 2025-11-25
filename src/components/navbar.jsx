import { Link, useLocation } from "react-router-dom"
import { Home, Award, Trophy, User } from "lucide-react"

export default function Navbar() {
  const location = useLocation()
  
  const isActive = (path) => location.pathname === path

  return (
    <nav className="fixed z-50 w-full h-16 max-w-lg -translate-x-1/2 bg-[#0A0F1F] border-2 border-[#00E5FF] rounded-full bottom-4 left-1/2 shadow-2xl shadow-[#00E5FF]/30">
      <div className="grid h-full max-w-lg grid-cols-4 mx-auto">
        
        {/* HOME */}
        <Link
          to="/menu"
          className={`inline-flex flex-col items-center justify-center px-5 rounded-s-full hover:bg-[#111827]/80 group transition-all duration-300 ${
            isActive('/menu') ? 'bg-[#111827]/60' : ''
          }`}
        >
          <Home 
            size={20} 
            className={`mb-1 transition-colors ${
              isActive('/menu') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
            }`}
          />
          <span className={`text-[10px] font-medium transition-colors ${
            isActive('/menu') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
          }`}>
            Inicio
          </span>
        </Link>

        {/* LOGROS */}
        <Link
          to="/med"
          className={`inline-flex flex-col items-center justify-center px-5 hover:bg-[#111827]/80 group transition-all duration-300 ${
            isActive('/med') ? 'bg-[#111827]/60' : ''
          }`}
        >
          <Award 
            size={20} 
            className={`mb-1 transition-colors ${
              isActive('/med') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
            }`}
          />
          <span className={`text-[10px] font-medium transition-colors ${
            isActive('/med') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
          }`}>
            Logros
          </span>
        </Link>

        {/* RANKING */}
        <Link
          to="/rank"
          className={`inline-flex flex-col items-center justify-center px-5 hover:bg-[#111827]/80 group transition-all duration-300 ${
            isActive('/rank') ? 'bg-[#111827]/60' : ''
          }`}
        >
          <Trophy 
            size={20} 
            className={`mb-1 transition-colors ${
              isActive('/rank') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
            }`}
          />
          <span className={`text-[10px] font-medium transition-colors ${
            isActive('/rank') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
          }`}>
            Ranking
          </span>
        </Link>

        {/* PERFIL */}
        <Link
          to="/user"
          className={`inline-flex flex-col items-center justify-center px-5 rounded-e-full hover:bg-[#111827]/80 group transition-all duration-300 ${
            isActive('/user') ? 'bg-[#111827]/60' : ''
          }`}
        >
          <User 
            size={20} 
            className={`mb-1 transition-colors ${
              isActive('/user') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
            }`}
          />
          <span className={`text-[10px] font-medium transition-colors ${
            isActive('/user') ? 'text-[#00E5FF]' : 'text-[#64748B] group-hover:text-[#00E5FF]'
          }`}>
            Perfil
          </span>
        </Link>
        
      </div>
    </nav>
  )
}