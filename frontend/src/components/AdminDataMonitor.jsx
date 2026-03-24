import React, { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
import { getDevices, getDeviceFields, getLatestData, getDeviceData, getUsers } from '../api'
import { HiOutlineChartBar, HiOutlineRefresh } from 'react-icons/hi'

const COLORS = ['#00d4ff', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6']

export default function AdminDataMonitor() {
  const [devices, setDevices] = useState([])
  const [users, setUsers] = useState([])
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [fields, setFields] = useState([])
  const [latest, setLatest] = useState({ data: {}, online: false, timestamp: null })
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadDevicesAndUsers()
  }, [])

  const loadDevicesAndUsers = async () => {
    try {
      const [devRes, userRes] = await Promise.all([getDevices(), getUsers()])
      setDevices(devRes.data)
      setUsers(userRes.data)
    } catch (err) {
      console.error('Failed to load devices', err)
    }
  }

  const selectDevice = async (deviceId) => {
    if (!deviceId) { setSelectedDevice(null); return }
    const id = Number(deviceId)
    setSelectedDevice(id)
    setLoading(true)
    try {
      const [fieldsRes, latestRes, historyRes] = await Promise.all([
        getDeviceFields(id),
        getLatestData(id),
        getDeviceData(id, { limit: 100 }),
      ])
      setFields(fieldsRes.data)
      setLatest(latestRes.data)
      setHistory(historyRes.data.reverse())
    } catch (err) {
      console.error('Failed to load device data', err)
      setFields([])
      setLatest({ data: {}, online: false })
      setHistory([])
    } finally {
      setLoading(false)
    }
  }

  const refreshData = () => {
    if (selectedDevice) selectDevice(selectedDevice)
  }

  const getUserName = (userId) => {
    const u = users.find(u => u.id === userId)
    return u ? u.username : `#${userId}`
  }

  const formatTime = (ts) => {
    if (!ts) return ''
    const t = new Date(ts)
    return `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}:${t.getSeconds().toString().padStart(2, '0')}`
  }

  const chartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0f1628',
      borderColor: '#1a2340',
      textStyle: { color: '#e5e7eb', fontSize: 12 },
    },
    legend: {
      data: fields.map(f => f.field_name),
      textStyle: { color: '#9ca3af', fontSize: 11 },
      top: 0,
    },
    grid: { top: 35, right: 16, bottom: 28, left: 48 },
    xAxis: {
      type: 'category',
      data: history.map(d => formatTime(d.timestamp)),
      axisLine: { lineStyle: { color: '#1a2340' } },
      axisLabel: { color: '#6b7280', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#1a2340' } },
      axisLabel: { color: '#6b7280', fontSize: 10 },
      splitLine: { lineStyle: { color: '#1a234022' } },
    },
    series: fields.map((f, idx) => ({
      name: f.field_name,
      type: 'line',
      data: history.map(d => (d.data && d.data[f.field_key]) ?? null),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: COLORS[idx % COLORS.length], width: 2 },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: COLORS[idx % COLORS.length] + '33' },
            { offset: 1, color: COLORS[idx % COLORS.length] + '05' },
          ],
        },
      },
    })),
  }

  return (
    <div className="space-y-5">
      {/* Device selector */}
      <div className="cyber-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 text-cyber-blue font-semibold whitespace-nowrap">
            <HiOutlineChartBar size={18} />
            <span>设备数据监控</span>
          </div>
          <select
            className="cyber-input flex-1"
            value={selectedDevice || ''}
            onChange={e => selectDevice(e.target.value)}
          >
            <option value="">-- 选择设备 --</option>
            {devices.map(d => (
              <option key={d.id} value={d.id}>
                {d.device_name} (#{d.id}) — 用户: {getUserName(d.user_id)}
              </option>
            ))}
          </select>
          {selectedDevice && (
            <button onClick={refreshData} className="cyber-btn-primary flex items-center gap-1.5 whitespace-nowrap">
              <HiOutlineRefresh size={16} className={loading ? 'animate-spin' : ''} />
              刷新
            </button>
          )}
        </div>
      </div>

      {selectedDevice && !loading && (
        <>
          {/* Status bar */}
          <div className="flex items-center gap-3 px-1">
            <span className={`w-2.5 h-2.5 rounded-full ${latest.online ? 'bg-cyber-green animate-pulse-slow' : 'bg-gray-600'}`} />
            <span className={`text-sm ${latest.online ? 'text-cyber-green' : 'text-gray-500'}`}>
              {latest.online ? '设备在线' : '设备离线'}
            </span>
            {latest.timestamp && (
              <span className="text-xs text-gray-600 ml-auto">
                最后更新: {new Date(latest.timestamp).toLocaleString('zh-CN')}
              </span>
            )}
          </div>

          {/* Current values */}
          {fields.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {fields.map((f, idx) => {
                const val = latest.data ? latest.data[f.field_key] : null
                return (
                  <div key={f.id} className="cyber-card text-center py-4">
                    <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">{f.field_name}</p>
                    <p className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS[idx % COLORS.length] }}>
                      {val !== null && val !== undefined ? (typeof val === 'number' ? val.toFixed(1) : val) : '--'}
                    </p>
                    {f.unit && <p className="text-[10px] text-gray-500 mt-0.5">{f.unit}</p>}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="cyber-card text-center py-6">
              <p className="text-gray-500 text-sm">此设备暂未配置字段</p>
            </div>
          )}

          {/* History chart */}
          {fields.length > 0 && history.length > 0 && (
            <div className="cyber-card">
              <h4 className="text-cyber-purple font-semibold text-sm mb-2">历史趋势</h4>
              <ReactECharts
                option={chartOption}
                style={{ height: 260, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          )}

          {fields.length > 0 && history.length === 0 && (
            <div className="cyber-card text-center py-6">
              <p className="text-gray-600 text-sm">暂无历史数据</p>
            </div>
          )}
        </>
      )}

      {loading && (
        <div className="text-center py-10">
          <p className="text-cyber-blue animate-pulse">加载数据中...</p>
        </div>
      )}
    </div>
  )
}
