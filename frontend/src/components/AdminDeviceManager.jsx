import React, { useState, useEffect } from 'react'
import { getDevices, createDevice, deleteDevice, getUsers } from '../api'
import { HiOutlinePlus, HiOutlineTrash, HiOutlineChip, HiOutlineCog } from 'react-icons/hi'
import DeviceFieldManager from './DeviceFieldManager'

export default function AdminDeviceManager() {
  const [devices, setDevices] = useState([])
  const [users, setUsers] = useState([])
  const [deviceName, setDeviceName] = useState('')
  const [assignUserId, setAssignUserId] = useState('')
  const [loading, setLoading] = useState(false)
  const [expandedDevice, setExpandedDevice] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [devRes, userRes] = await Promise.all([getDevices(), getUsers()])
      setDevices(devRes.data)
      setUsers(userRes.data)
    } catch (err) {
      console.error('Failed to load data', err)
    }
  }

  const handleCreate = async () => {
    if (!deviceName.trim() || !assignUserId) return
    setLoading(true)
    try {
      await createDevice({ device_name: deviceName, user_id: Number(assignUserId) })
      setDeviceName('')
      setAssignUserId('')
      loadData()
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
      loadData()
    } catch (err) {
      alert('删除失败: ' + (err.response?.data?.detail || err.message))
    }
  }

  const toggleExpand = (id) => {
    setExpandedDevice(prev => prev === id ? null : id)
  }

  const getUserName = (userId) => {
    const u = users.find(u => u.id === userId)
    return u ? u.username : `用户#${userId}`
  }

  return (
    <div className="space-y-6">
      {/* Create device */}
      <div className="cyber-card">
        <h3 className="text-cyber-blue font-semibold mb-4">创建设备并绑定用户</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            className="cyber-input flex-1"
            placeholder="设备名称"
            value={deviceName}
            onChange={e => setDeviceName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
          />
          <select
            className="cyber-input sm:w-48"
            value={assignUserId}
            onChange={e => setAssignUserId(e.target.value)}
          >
            <option value="">-- 选择用户 --</option>
            {users.filter(u => u.role === 'user').map(u => (
              <option key={u.id} value={u.id}>{u.username}</option>
            ))}
          </select>
          <button
            onClick={handleCreate}
            disabled={loading || !assignUserId}
            className="cyber-btn-primary flex items-center justify-center gap-2"
          >
            <HiOutlinePlus size={16} />
            {loading ? '创建中...' : '创建设备'}
          </button>
        </div>
      </div>

      {/* Device list */}
      <div className="space-y-3">
        {devices.map(d => (
          <div key={d.id}>
            <div className="cyber-card flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-cyber-blue/10 border border-cyber-blue/30 flex items-center justify-center flex-shrink-0">
                  <HiOutlineChip size={20} className="text-cyber-blue" />
                </div>
                <div className="min-w-0">
                  <p className="text-gray-200 font-medium">{d.device_name}</p>
                  <p className="text-xs text-gray-500">
                    ID: {d.id} · 绑定用户: <span className="text-cyber-purple">{getUserName(d.user_id)}</span>
                  </p>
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
          <p className="text-gray-500">暂无设备，请先创建用户再创建设备</p>
        </div>
      )}
    </div>
  )
}
