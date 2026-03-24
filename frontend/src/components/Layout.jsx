import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { HiOutlineLogout, HiOutlineMenu, HiOutlineX,
         HiOutlineHome, HiOutlineCog } from 'react-icons/hi'

export default function Layout({ children }) {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Admin gets full sidebar; user gets minimal top-bar
  if (!isAdmin) {
    // ──── User Layout: clean top-bar + full content ────
    return (
      <div className="min-h-screen flex flex-col cyber-scanlines">
        <header className="flex items-center justify-between px-4 py-3 bg-cyber-panel/90 backdrop-blur-sm border-b border-cyber-border sticky top-0 z-20">
          <button onClick={() => navigate('/home')} className="flex items-center gap-2 text-cyber-blue font-bold text-lg cyber-glow-text">
            <HiOutlineHome size={22} />
            <span>我的设备</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">{user?.username}</span>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 transition p-2 min-h-[44px] min-w-[44px] flex items-center justify-center">
              <HiOutlineLogout size={20} />
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-auto cyber-grid-bg">
          {children}
        </main>
      </div>
    )
  }

  // ──── Admin Layout: sidebar ────
  return (
    <div className="min-h-screen flex flex-col md:flex-row cyber-scanlines">
      {/* Mobile header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-cyber-panel border-b border-cyber-border">
        <h1 className="text-cyber-blue font-bold text-lg cyber-glow-text">IoT 管理后台</h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-300 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center">
          {sidebarOpen ? <HiOutlineX size={24} /> : <HiOutlineMenu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        ${sidebarOpen ? 'block' : 'hidden'} md:block
        w-full md:w-64 md:min-h-screen
        bg-cyber-panel border-r border-cyber-border
        flex-shrink-0 z-30
        ${sidebarOpen ? 'fixed inset-0 top-[64px] md:relative md:top-0' : ''}
      `}>
        <div className="p-6 hidden md:block">
          <h1 className="text-2xl font-bold text-cyber-blue cyber-glow-text tracking-wider">
            IoT 管理后台
          </h1>
          <p className="text-xs text-gray-500 mt-1">v1.0.0</p>
        </div>

        <nav className="px-3 py-2">
          <button
            onClick={() => { navigate('/admin'); setSidebarOpen(false) }}
            className={`
              w-full flex items-center gap-3 px-4 py-3 mb-1 rounded-lg text-sm
              transition-all duration-200 min-h-[44px]
              ${location.pathname === '/admin'
                ? 'bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/30 shadow-neon-blue'
                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }
            `}
          >
            <HiOutlineCog size={20} />
            <span>系统管理</span>
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-cyber-border hidden md:block">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-300">{user?.username}</p>
              <p className="text-xs text-cyber-purple">管理员</p>
            </div>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 transition p-2 min-h-[44px] min-w-[44px] flex items-center justify-center">
              <HiOutlineLogout size={20} />
            </button>
          </div>
        </div>

        {/* Mobile logout */}
        <div className="md:hidden p-4 border-t border-cyber-border">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg min-h-[44px]">
            <HiOutlineLogout size={20} />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-4 md:p-8 overflow-auto cyber-grid-bg">
        {children}
      </main>
    </div>
  )
}
