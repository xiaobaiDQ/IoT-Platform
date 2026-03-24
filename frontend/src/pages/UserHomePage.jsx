import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDevices, getLatestData, getDeviceFields } from '../api'
import { HiOutlineChip, HiOutlineStatusOnline } from 'react-icons/hi'

const COLORS = ['#00d4ff', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6']

export default function UserHomePage() {
  const navigate = useNavigate()
  const [devices, setDevices] = useState([])
  const [deviceMeta, setDeviceMeta] = useState({}) // { deviceId: { fields, latest } }
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDevices()
  }, [])

  const loadDevices = async () => {
    try {
      const res = await getDevices()
      const devs = res.data

      // If only one device, go directly to detail page
      if (devs.length === 1) {
        navigate(`/device/${devs[0].id}`, { replace: true })
        return
      }

      setDevices(devs)

      // Load fields + latest data for each device
      const meta = {}
      await Promise.all(
        devs.map(async (d) => {
          try {
            const [fieldsRes, latestRes] = await Promise.all([
              getDeviceFields(d.id),
              getLatestData(d.id),
            ])
            meta[d.id] = { fields: fieldsRes.data, latest: latestRes.data }
          } catch {
            meta[d.id] = { fields: [], latest: { data: {}, online: false } }
          }
        })
      )
      setDeviceMeta(meta)
    } catch (err) {
      console.error('Failed to load devices', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-cyber-blue animate-pulse text-lg">加载设备中...</div>
      </div>
    )
  }

  if (devices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <HiOutlineChip size={64} className="text-gray-600 mb-4" />
        <p className="text-gray-400 text-lg">暂无设备</p>
        <p className="text-gray-600 text-sm mt-1">请联系管理员为您分配设备</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-xl font-bold text-gray-200 mb-6">我的设备</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {devices.map(d => {
          const meta = deviceMeta[d.id] || { fields: [], latest: { data: {}, online: false } }
          const { fields, latest } = meta
          const isOnline = latest.online

          return (
            <button
              key={d.id}
              onClick={() => navigate(`/device/${d.id}`)}
              className="cyber-card text-left transition-all duration-200 hover:border-cyber-blue/60 hover:shadow-neon-blue active:scale-[0.98] cursor-pointer"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cyber-blue/10 border border-cyber-blue/30 flex items-center justify-center">
                    <HiOutlineChip size={22} className="text-cyber-blue" />
                  </div>
                  <div>
                    <p className="text-gray-100 font-semibold">{d.device_name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-cyber-green status-online' : 'bg-gray-600'}`} />
                  <span className={`text-xs font-medium ${isOnline ? 'text-cyber-green' : 'text-gray-500'}`}>
                    {isOnline ? '在线' : '离线'}
                  </span>
                </div>
              </div>

              {/* Dynamic field values preview */}
              {fields.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {fields.slice(0, 4).map((f, idx) => {
                    const val = latest.data ? latest.data[f.field_key] : null
                    return (
                      <div key={f.id} className="bg-cyber-deeper rounded-lg px-3 py-2.5">
                        <p className="text-[10px] uppercase tracking-widest text-gray-500">{f.field_name}</p>
                        <p className="text-xl font-bold mt-0.5" style={{ color: COLORS[idx % COLORS.length] }}>
                          {val !== null && val !== undefined ? (typeof val === 'number' ? val.toFixed(1) : val) : '--'}
                          {f.unit && <span className="text-[10px] text-gray-500 ml-1">{f.unit}</span>}
                        </p>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="bg-cyber-deeper rounded-md px-3 py-3 text-center">
                  <p className="text-xs text-gray-600">暂未配置传感器字段</p>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
