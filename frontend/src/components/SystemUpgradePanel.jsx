import React, { useState, useEffect } from 'react'
import { triggerUpgrade, getUpgradeStatus, healthCheck } from '../api'
import { HiOutlineRefresh, HiOutlineStatusOnline } from 'react-icons/hi'

export default function SystemUpgradePanel() {
  const [status, setStatus] = useState({ status: 'idle', message: '暂无升级任务' })
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadHealth()
  }, [])

  const loadHealth = async () => {
    try {
      const res = await healthCheck()
      setHealth(res.data)
    } catch (err) {
      console.error('Health check failed', err)
    }
  }

  const handleUpgrade = async () => {
    if (!confirm('确认执行系统升级？服务将短暂中断。')) return
    setLoading(true)
    try {
      const res = await triggerUpgrade()
      setStatus(res.data)
      // Poll status
      const interval = setInterval(async () => {
        try {
          const r = await getUpgradeStatus()
          setStatus(r.data)
          if (r.data.status === 'success' || r.data.status === 'failed') {
            clearInterval(interval)
            setLoading(false)
          }
        } catch {
          clearInterval(interval)
          setLoading(false)
        }
      }, 3000)
    } catch (err) {
      setStatus({ status: 'failed', message: err.response?.data?.detail || err.message })
      setLoading(false)
    }
  }

  const statusColor = {
    idle: 'text-gray-400',
    started: 'text-cyber-yellow',
    running: 'text-cyber-blue',
    success: 'text-cyber-green',
    failed: 'text-red-400',
  }

  return (
    <div className="space-y-6">
      {/* System info */}
      <div className="cyber-card">
        <h3 className="text-cyber-blue font-semibold mb-4 flex items-center gap-2">
          <HiOutlineStatusOnline size={20} />
          系统信息
        </h3>
        {health && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-cyber-deeper rounded-lg p-4 text-center">
              <p className="cyber-label">状态</p>
              <p className="text-cyber-green font-semibold mt-1">{health.status}</p>
            </div>
            <div className="bg-cyber-deeper rounded-lg p-4 text-center">
              <p className="cyber-label">版本</p>
              <p className="text-cyber-blue font-semibold mt-1">{health.version}</p>
            </div>
            <div className="bg-cyber-deeper rounded-lg p-4 text-center">
              <p className="cyber-label">MQTT连接</p>
              <p className={`font-semibold mt-1 ${health.mqtt_connected ? 'text-cyber-green' : 'text-red-400'}`}>
                {health.mqtt_connected ? '已连接' : '未连接'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Upgrade */}
      <div className="cyber-card">
        <h3 className="text-cyber-purple font-semibold mb-4 flex items-center gap-2">
          <HiOutlineRefresh size={20} />
          平台升级 (Docker OTA)
        </h3>
        <div className="bg-cyber-deeper rounded-lg p-4 mb-4">
          <p className="cyber-label">升级状态</p>
          <p className={`font-semibold mt-1 ${statusColor[status.status] || 'text-gray-400'}`}>
            [{status.status.toUpperCase()}] {status.message}
          </p>
        </div>
        <button
          onClick={handleUpgrade}
          disabled={loading}
          className="cyber-btn-purple flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <HiOutlineRefresh size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? '升级中...' : '执行系统升级'}
        </button>
        <p className="text-xs text-gray-500 mt-3">
          升级将执行: docker-compose pull → down → up -d，服务会短暂中断。
        </p>
      </div>
    </div>
  )
}
