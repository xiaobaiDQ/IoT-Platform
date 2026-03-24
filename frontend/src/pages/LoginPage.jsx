import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { HiOutlineLightningBolt } from 'react-icons/hi'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const userData = await login(username, password)
      navigate(userData.role === 'admin' ? '/admin' : '/home')
    } catch (err) {
      setError(err.response?.data?.detail || '登录失败，请检查用户名和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-cyber-dark">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-blue/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-purple/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyber-blue/10 border border-cyber-blue/30 shadow-neon-blue mb-4">
            <HiOutlineLightningBolt size={32} className="text-cyber-blue" />
          </div>
          <h1 className="text-3xl font-bold text-cyber-blue cyber-glow-text">IoT Platform</h1>
          <p className="text-gray-500 text-sm mt-2">物联网管理平台</p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="cyber-card space-y-5">
          <div>
            <label className="cyber-label">用户名</label>
            <input
              className="cyber-input"
              type="text"
              placeholder="请输入用户名"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label className="cyber-label">密码</label>
            <input
              className="cyber-input"
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-md p-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cyber-btn-primary text-base font-semibold py-3"
          >
            {loading ? '登录中...' : '登 录'}
          </button>

          <p className="text-xs text-gray-600 text-center">
            默认管理员: admin / admin123
          </p>
        </form>
      </div>
    </div>
  )
}
