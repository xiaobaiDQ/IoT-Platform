import React from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/AdminDashboard'
import UserHomePage from './pages/UserHomePage'
import UserDeviceDetailPage from './pages/UserDeviceDetailPage'

function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-dark">
      <div className="text-cyber-blue animate-pulse text-lg">加载中...</div>
    </div>
  )
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return <Layout>{children}</Layout>
}

function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/home" replace />
  return <Layout>{children}</Layout>
}

function LoginRedirect() {
  const { user, isAdmin } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (isAdmin) return <Navigate to="/admin" replace />
  return <Navigate to="/home" replace />
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={user ? <LoginRedirect /> : <LoginPage />} />
      {/* Admin routes */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      {/* User routes */}
      <Route path="/home" element={<PrivateRoute><UserHomePage /></PrivateRoute>} />
      <Route path="/device/:deviceId" element={<PrivateRoute><UserDeviceDetailPage /></PrivateRoute>} />
      {/* Fallback */}
      <Route path="*" element={<LoginRedirect />} />
    </Routes>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </HashRouter>
  )
}
