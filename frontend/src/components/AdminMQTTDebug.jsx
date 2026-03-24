import React, { useState, useEffect } from 'react'
import { getDevices, publishMessage } from '../api'
import { HiOutlineLightningBolt, HiOutlinePaperAirplane } from 'react-icons/hi'

export default function AdminMQTTDebug() {
  const [devices, setDevices] = useState([])
  const [selectedDeviceId, setSelectedDeviceId] = useState('')
  const [topic, setTopic] = useState('')
  const [payload, setPayload] = useState('{\n  \n}')
  const [sending, setSending] = useState(false)
  const [logs, setLogs] = useState([])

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

  const handleDeviceChange = (id) => {
    setSelectedDeviceId(id)
    if (id) setTopic(`device/${id}/config`)
  }

  const handleSend = async () => {
    if (!selectedDeviceId || !topic.trim()) return
    let parsed
    try {
      parsed = JSON.parse(payload)
    } catch {
      addLog('error', 'JSON 格式错误，请检查')
      return
    }
    setSending(true)
    try {
      await publishMessage({
        device_id: Number(selectedDeviceId),
        topic: topic.trim(),
        payload: parsed,
      })
      addLog('success', `→ ${topic}  ${JSON.stringify(parsed)}`)
    } catch (err) {
      addLog('error', `发送失败: ${err.response?.data?.detail || err.message}`)
    } finally {
      setSending(false)
    }
  }

  const addLog = (type, msg) => {
    const ts = new Date().toLocaleTimeString('zh-CN')
    setLogs(prev => [{ type, msg, ts }, ...prev].slice(0, 50))
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="cyber-card">
        <div className="flex items-center gap-2 text-cyber-purple font-semibold mb-4">
          <HiOutlineLightningBolt size={18} />
          <span>MQTT 调试终端</span>
        </div>

        <div className="space-y-3">
          {/* Device select */}
          <div>
            <label className="cyber-label">目标设备</label>
            <select
              className="cyber-input"
              value={selectedDeviceId}
              onChange={e => handleDeviceChange(e.target.value)}
            >
              <option value="">-- 选择设备 --</option>
              {devices.map(d => (
                <option key={d.id} value={d.id}>{d.device_name} (#{d.id})</option>
              ))}
            </select>
          </div>

          {/* Topic */}
          <div>
            <label className="cyber-label">Topic</label>
            <input
              className="cyber-input font-mono text-sm"
              placeholder="device/1/config"
              value={topic}
              onChange={e => setTopic(e.target.value)}
            />
          </div>

          {/* Payload */}
          <div>
            <label className="cyber-label">JSON Payload</label>
            <textarea
              className="cyber-input font-mono text-sm resize-none"
              rows={5}
              placeholder='{ "key": "value" }'
              value={payload}
              onChange={e => setPayload(e.target.value)}
            />
          </div>

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={sending || !selectedDeviceId || !topic.trim()}
            className="cyber-btn-purple w-full flex items-center justify-center gap-2"
          >
            <HiOutlinePaperAirplane size={16} className={sending ? 'animate-pulse' : ''} />
            {sending ? '发送中...' : '发送 MQTT 消息'}
          </button>

          {/* Quick templates */}
          {selectedDeviceId && (
            <div className="flex flex-wrap gap-2">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider self-center">快捷:</span>
              <button
                className="text-xs text-cyber-blue border border-cyber-blue/30 rounded px-2 py-1 hover:bg-cyber-blue/10 transition"
                onClick={() => { setTopic(`device/${selectedDeviceId}/config`); setPayload('{\n  "temp_threshold": 30\n}') }}
              >
                设置阈值
              </button>
              <button
                className="text-xs text-cyber-green border border-cyber-green/30 rounded px-2 py-1 hover:bg-cyber-green/10 transition"
                onClick={() => { setTopic(`device/${selectedDeviceId}/command`); setPayload('{\n  "action": "restart"\n}') }}
              >
                重启设备
              </button>
              <button
                className="text-xs text-cyber-yellow border border-cyber-yellow/30 rounded px-2 py-1 hover:bg-cyber-yellow/10 transition"
                onClick={() => { setTopic(`device/${selectedDeviceId}/command`); setPayload('{\n  "action": "status"\n}') }}
              >
                查询状态
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Log console */}
      {logs.length > 0 && (
        <div className="cyber-card">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-cyber-green font-semibold text-sm">发送日志</h4>
            <button onClick={() => setLogs([])} className="text-xs text-gray-500 hover:text-gray-300 transition">
              清空
            </button>
          </div>
          <div className="bg-cyber-deeper rounded-lg p-3 max-h-48 overflow-y-auto font-mono text-xs space-y-1.5">
            {logs.map((log, i) => (
              <div key={i} className={`flex gap-2 ${log.type === 'error' ? 'text-red-400' : 'text-cyber-green'}`}>
                <span className="text-gray-600 flex-shrink-0">{log.ts}</span>
                <span className="break-all">{log.msg}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
