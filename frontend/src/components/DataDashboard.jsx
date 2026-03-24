import React, { useState, useEffect, useRef } from 'react'
import ReactECharts from 'echarts-for-react'
import { getDeviceData, getLatestData, getDeviceFields } from '../api'
import { useWebSocket } from '../hooks/useWebSocket'

const COLORS = ['#00d4ff', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6']

export default function DataDashboard({ deviceId }) {
  const [fields, setFields] = useState([])
  const [latest, setLatest] = useState({ data: {}, online: false, timestamp: null })
  const [history, setHistory] = useState([])
  const { lastMessage, connected } = useWebSocket(deviceId)
  const chartRef = useRef(null)

  useEffect(() => {
    if (deviceId) {
      loadData()
    }
  }, [deviceId])

  useEffect(() => {
    if (lastMessage && lastMessage.type === 'sensor_data' && lastMessage.device_id === deviceId) {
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
  }, [lastMessage, deviceId])

  const loadData = async () => {
    try {
      const [latestRes, historyRes, fieldsRes] = await Promise.all([
        getLatestData(deviceId),
        getDeviceData(deviceId, { limit: 100 }),
        getDeviceFields(deviceId),
      ])
      setLatest(latestRes.data)
      setHistory(historyRes.data.reverse())
      setFields(fieldsRes.data)
    } catch (err) {
      console.error('Failed to load data', err)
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

  if (!deviceId) {
    return <div className="text-gray-500 text-center py-8">请先选择设备</div>
  }

  return (
    <div className="space-y-4">
      {/* Dynamic status cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Online status */}
        <div className="cyber-card text-center">
          <p className="cyber-label">设备状态</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className={`w-3 h-3 rounded-full ${latest.online ? 'bg-cyber-green animate-pulse-slow shadow-neon-green' : 'bg-gray-600'}`} />
            <span className={`text-xl font-semibold ${latest.online ? 'text-cyber-green' : 'text-gray-500'}`}>
              {latest.online ? '在线' : '离线'}
            </span>
          </div>
        </div>

        {/* WebSocket */}
        <div className="cyber-card text-center">
          <p className="cyber-label">实时连接</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className={`w-3 h-3 rounded-full ${connected ? 'bg-cyber-purple animate-pulse-slow shadow-neon-purple' : 'bg-gray-600'}`} />
            <span className={`text-xl font-semibold ${connected ? 'text-cyber-purple' : 'text-gray-500'}`}>
              {connected ? '已连接' : '未连接'}
            </span>
          </div>
        </div>

        {/* Dynamic field value cards */}
        {fields.map((f, idx) => {
          const val = latest.data ? latest.data[f.field_key] : null
          return (
            <div key={f.id} className="cyber-card text-center">
              <p className="cyber-label">{f.field_name}</p>
              <p className={`text-3xl md:text-4xl font-bold mt-2 ${val !== null && val !== undefined ? 'cyber-glow-text' : 'text-gray-600'}`}
                 style={{ color: val !== null && val !== undefined ? COLORS[idx % COLORS.length] : undefined }}>
                {val !== null && val !== undefined ? (typeof val === 'number' ? val.toFixed(1) : val) : '--'}
                {f.unit && <span className="text-lg text-gray-400 ml-1">{f.unit}</span>}
              </p>
            </div>
          )
        })}
      </div>

      {fields.length === 0 && (
        <div className="cyber-card text-center py-6">
          <p className="text-gray-500">暂未配置字段，请在设备管理中为此设备添加传感器字段</p>
        </div>
      )}

      {/* Chart */}
      {fields.length > 0 && (
        <div className="cyber-card">
          <h3 className="text-cyber-blue font-semibold mb-2">历史数据曲线</h3>
          <div className="w-full" style={{ minHeight: 300 }}>
            <ReactECharts
              ref={chartRef}
              option={chartOption}
              style={{ height: 300, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>
        </div>
      )}

      {/* Last update */}
      {latest.timestamp && (
        <p className="text-xs text-gray-500 text-right">
          最后更新: {new Date(latest.timestamp).toLocaleString('zh-CN')}
        </p>
      )}
    </div>
  )
}
