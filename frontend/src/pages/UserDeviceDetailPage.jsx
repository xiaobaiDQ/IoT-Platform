import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactECharts from 'echarts-for-react'
import { getDeviceData, getLatestData, getDeviceFields, getDevices } from '../api'
import { useWebSocket } from '../hooks/useWebSocket'
import { HiOutlineArrowLeft, HiOutlineStatusOnline } from 'react-icons/hi'
import DeviceControlPanel from '../components/DeviceControlPanel'

const COLORS = ['#00d4ff', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6']

export default function UserDeviceDetailPage() {
  const { deviceId } = useParams()
  const navigate = useNavigate()
  const numDeviceId = Number(deviceId)

  const [device, setDevice] = useState(null)
  const [fields, setFields] = useState([])
  const [latest, setLatest] = useState({ data: {}, online: false, timestamp: null })
  const [history, setHistory] = useState([])
  const [showBack, setShowBack] = useState(true)
  const { lastMessage, connected } = useWebSocket(numDeviceId)
  const chartRef = useRef(null)

  useEffect(() => {
    loadData()
  }, [deviceId])

  useEffect(() => {
    if (lastMessage && lastMessage.type === 'sensor_data' && lastMessage.device_id === numDeviceId) {
      setLatest({
        data: lastMessage.data || {},
        online: true,
        timestamp: lastMessage.timestamp,
      })
      setHistory(prev => {
        const next = [...prev, { data: lastMessage.data || {}, timestamp: lastMessage.timestamp }]
        return next.slice(-100)
      })
    }
  }, [lastMessage, numDeviceId])

  const loadData = async () => {
    try {
      const [devicesRes, fieldsRes, latestRes, historyRes] = await Promise.all([
        getDevices(),
        getDeviceFields(numDeviceId),
        getLatestData(numDeviceId),
        getDeviceData(numDeviceId, { limit: 100 }),
      ])

      const dev = devicesRes.data.find(d => d.id === numDeviceId)
      setDevice(dev || null)
      setFields(fieldsRes.data)
      setLatest(latestRes.data)
      setHistory(historyRes.data.reverse())

      // If user only has 1 device, hide back button
      setShowBack(devicesRes.data.length > 1)
    } catch (err) {
      console.error('Failed to load device data', err)
    }
  }

  const formatTime = (ts) => {
    const t = new Date(ts)
    return `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}:${t.getSeconds().toString().padStart(2, '0')}`
  }

  const chartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0f1628',
      borderColor: '#1a2340',
      textStyle: { color: '#e5e7eb' },
    },
    legend: {
      data: fields.map(f => f.field_name),
      textStyle: { color: '#9ca3af' },
      top: 0,
    },
    grid: { top: 40, right: 20, bottom: 30, left: 50 },
    xAxis: {
      type: 'category',
      data: history.map(d => formatTime(d.timestamp)),
      axisLine: { lineStyle: { color: '#1a2340' } },
      axisLabel: { color: '#6b7280', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#1a2340' } },
      axisLabel: { color: '#6b7280' },
      splitLine: { lineStyle: { color: '#1a234033' } },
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
            { offset: 0, color: COLORS[idx % COLORS.length] + '4D' },
            { offset: 1, color: COLORS[idx % COLORS.length] + '05' },
          ],
        },
      },
    })),
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={() => navigate('/home')}
            className="text-gray-400 hover:text-cyber-blue transition p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <HiOutlineArrowLeft size={22} />
          </button>
        )}
        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-100">
            {device ? device.device_name : `设备 #${deviceId}`}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${latest.online ? 'bg-cyber-green status-online' : 'bg-gray-600'}`} />
          <span className={`text-sm font-medium ${latest.online ? 'text-cyber-green' : 'text-gray-500'}`}>
            {latest.online ? '在线' : '离线'}
          </span>
          <span className="mx-1 text-gray-700">|</span>
          <HiOutlineStatusOnline size={16} className={connected ? 'text-cyber-purple' : 'text-gray-600'} />
          <span className={`text-xs ${connected ? 'text-cyber-purple' : 'text-gray-600'}`}>
            {connected ? '实时' : '断开'}
          </span>
        </div>
      </div>

      {/* Dynamic value cards */}
      {fields.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {fields.map((f, idx) => {
            const val = latest.data ? latest.data[f.field_key] : null
            return (
              <div key={f.id} className="cyber-stat-card">
                <p className="text-[11px] uppercase tracking-wider text-gray-500 mb-1">{f.field_name}</p>
                <p className="text-3xl md:text-4xl font-bold" style={{ color: COLORS[idx % COLORS.length] }}>
                  {val !== null && val !== undefined ? (typeof val === 'number' ? val.toFixed(1) : val) : '--'}
                </p>
                {f.unit && <p className="text-xs text-gray-500 mt-1">{f.unit}</p>}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="cyber-card text-center py-8">
          <p className="text-gray-500">暂未配置传感器字段</p>
          <p className="text-gray-600 text-xs mt-1">请联系管理员为此设备添加字段</p>
        </div>
      )}

      {/* Chart */}
      {fields.length > 0 && history.length > 0 && (
        <div className="cyber-card">
          <h3 className="text-cyber-blue font-semibold mb-2 text-sm">历史数据</h3>
          <div className="w-full" style={{ minHeight: 280 }}>
            <ReactECharts
              ref={chartRef}
              option={chartOption}
              style={{ height: 280, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>
        </div>
      )}

      {/* Device control */}
      <DeviceControlPanel deviceId={numDeviceId} fields={fields} />

      {/* Last update */}
      {latest.timestamp && (
        <p className="text-xs text-gray-600 text-right">
          最后更新: {new Date(latest.timestamp).toLocaleString('zh-CN')}
        </p>
      )}
    </div>
  )
}
