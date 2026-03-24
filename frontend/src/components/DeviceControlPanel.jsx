import React, { useState } from 'react'
import { publishMessage } from '../api'
import { HiOutlinePaperAirplane, HiOutlineAdjustments } from 'react-icons/hi'

export default function DeviceControlPanel({ deviceId, fields }) {
  const [mode, setMode] = useState('quick') // 'quick' or 'custom'
  const [quickValues, setQuickValues] = useState({})
  const [customPayload, setCustomPayload] = useState('{\n  \n}')
  const [customTopic, setCustomTopic] = useState(`device/${deviceId}/config`)
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const handleQuickSend = async () => {
    const payload = {}
    Object.entries(quickValues).forEach(([key, val]) => {
      if (val !== '' && val !== undefined) {
        const num = Number(val)
        payload[key] = isNaN(num) ? val : num
      }
    })
    if (Object.keys(payload).length === 0) {
      setFeedback({ type: 'error', msg: '请至少填写一个值' })
      return
    }
    await doSend(`device/${deviceId}/config`, payload)
  }

  const handleCustomSend = async () => {
    let parsed
    try {
      parsed = JSON.parse(customPayload)
    } catch {
      setFeedback({ type: 'error', msg: 'JSON 格式错误' })
      return
    }
    await doSend(customTopic, parsed)
  }

  const doSend = async (topic, payload) => {
    setSending(true)
    setFeedback(null)
    try {
      await publishMessage({ device_id: deviceId, topic, payload })
      setFeedback({ type: 'success', msg: `已发送: ${JSON.stringify(payload)}` })
    } catch (err) {
      setFeedback({ type: 'error', msg: `发送失败: ${err.response?.data?.detail || err.message}` })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="cyber-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-cyber-purple font-semibold text-sm">
          <HiOutlineAdjustments size={18} />
          <span>设备控制</span>
        </div>
        <div className="flex rounded-lg overflow-hidden border border-cyber-border">
          <button
            onClick={() => setMode('quick')}
            className={`px-3 py-1.5 text-xs font-medium transition-all ${
              mode === 'quick' ? 'bg-cyber-purple/20 text-cyber-purple' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            快捷控制
          </button>
          <button
            onClick={() => setMode('custom')}
            className={`px-3 py-1.5 text-xs font-medium transition-all ${
              mode === 'custom' ? 'bg-cyber-purple/20 text-cyber-purple' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            自定义
          </button>
        </div>
      </div>

      {mode === 'quick' ? (
        <div className="space-y-3">
          {fields.length > 0 ? (
            <>
              <p className="text-xs text-gray-500">设置阈值或向设备发送配置：</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {fields.map(f => (
                  <div key={f.field_key} className="flex items-center gap-2">
                    <label className="text-xs text-gray-400 w-20 flex-shrink-0 text-right">
                      {f.field_name}阈值
                    </label>
                    <input
                      className="cyber-input text-sm flex-1"
                      type="number"
                      step="0.1"
                      placeholder={`${f.field_key}_threshold`}
                      value={quickValues[`${f.field_key}_threshold`] || ''}
                      onChange={e => setQuickValues(prev => ({ ...prev, [`${f.field_key}_threshold`]: e.target.value }))}
                    />
                    {f.unit && <span className="text-xs text-gray-500 w-8">{f.unit}</span>}
                  </div>
                ))}
              </div>
              <button
                onClick={handleQuickSend}
                disabled={sending}
                className="cyber-btn-purple w-full flex items-center justify-center gap-2"
              >
                <HiOutlinePaperAirplane size={14} />
                {sending ? '发送中...' : '发送配置'}
              </button>
            </>
          ) : (
            <p className="text-gray-600 text-sm text-center py-3">暂无字段，请先联系管理员配置</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="cyber-label">Topic</label>
            <input
              className="cyber-input font-mono text-sm"
              value={customTopic}
              onChange={e => setCustomTopic(e.target.value)}
            />
          </div>
          <div>
            <label className="cyber-label">JSON Payload</label>
            <textarea
              className="cyber-input font-mono text-sm resize-none"
              rows={4}
              value={customPayload}
              onChange={e => setCustomPayload(e.target.value)}
            />
          </div>
          <button
            onClick={handleCustomSend}
            disabled={sending || !customTopic.trim()}
            className="cyber-btn-purple w-full flex items-center justify-center gap-2"
          >
            <HiOutlinePaperAirplane size={14} />
            {sending ? '发送中...' : '发送 MQTT 消息'}
          </button>
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div className={`mt-3 rounded-md px-3 py-2 text-xs ${
          feedback.type === 'error'
            ? 'bg-red-500/10 border border-red-500/30 text-red-400'
            : 'bg-cyber-green/10 border border-cyber-green/30 text-cyber-green'
        }`}>
          {feedback.msg}
        </div>
      )}
    </div>
  )
}
