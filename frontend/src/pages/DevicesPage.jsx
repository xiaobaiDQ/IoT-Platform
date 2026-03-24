import React, { useState, useEffect } from 'react'
import { getDevices, createDevice, deleteDevice } from '../api'
import { HiOutlinePlus, HiOutlineTrash, HiOutlineChip, HiOutlineCog } from 'react-icons/hi'
import DeviceFieldManager from '../components/DeviceFieldManager'

export default function DevicesPage() {
  const [devices, setDevices] = useState([])
  const [deviceName, setDeviceName] = useState('')
  const [loading, setLoading] = useState(false)
  const [expandedDevice, setExpandedDevice] = useState(null)

  useEffect(() => {
    loadDevices()
  }, [])

  const loadDevices = async () => {
    try {
      const res = await getDevices()
      setDevices(res.data)
    } catch (err) {
      console.error('Failed to load devices', err)
    }
  }

  const handleCreate = async () => {
    if (!deviceName.trim()) return
    setLoading(true)
    try {
      await createDevice({ device_name: deviceName })
      setDeviceName('')
      loadDevices()
    } catch (err) {
      alert('创建失败: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('确认删除该设备？关联的数据将一并删除。')) return
    try {
      await deleteDevice(id)
      if (expandedDevice === id) setExpandedDevice(null)
      loadDevices()
    } catch (err) {
      alert('删除失败: ' + (err.response?.data?.detail || err.message))
    }
  }

  const toggleExpand = (id) => {
    setExpandedDevice(prev => prev === id ? null : id)
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-cyber-blue cyber-glow-text">设备管理</h2>

      {/* Create device */}
      <div className="cyber-card">
        <h3 className="text-cyber-blue font-semibold mb-4">添加设备</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            className="cyber-input flex-1"
            placeholder="设备名称"
            value={deviceName}
            onChange={e => setDeviceName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
          />
          <button
            onClick={handleCreate}
            disabled={loading}
            className="cyber-btn-primary flex items-center justify-center gap-2"
          >
            <HiOutlinePlus size={16} />
            {loading ? '添加中...' : '添加设备'}
          </button>
        </div>
      </div>

      {/* Device list */}
      <div className="space-y-4">
        {devices.map(d => (
          <div key={d.id}>
            <div className="cyber-card flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-cyber-blue/10 border border-cyber-blue/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <HiOutlineChip size={20} className="text-cyber-blue" />
                </div>
                <div>
                  <p className="text-gray-200 font-medium">{d.device_name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">ID: {d.id}</p>
                  <p className="text-xs text-gray-600 mt-0.5">用户ID: {d.user_id}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => toggleExpand(d.id)}
                  className={`p-2 min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors ${
                    expandedDevice === d.id ? 'text-cyber-purple' : 'text-gray-500 hover:text-cyber-purple'
                  }`}
                  title="配置传感器字段"
                >
                  <HiOutlineCog size={18} />
                </button>
                <button
                  onClick={() => handleDelete(d.id)}
                  className="text-red-400 hover:text-red-300 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <HiOutlineTrash size={18} />
                </button>
              </div>
            </div>
            {/* Expandable field manager */}
            {expandedDevice === d.id && (
              <div className="mt-2">
                <DeviceFieldManager deviceId={d.id} />
              </div>
            )}
          </div>
        ))}
      </div>

      {devices.length === 0 && (
        <div className="cyber-card text-center py-12">
          <HiOutlineChip size={48} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500">暂无设备，点击上方添加</p>
        </div>
      )}
    </div>
  )
}
