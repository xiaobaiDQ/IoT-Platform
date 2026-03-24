import React, { useState, useEffect } from 'react'
import { getTopics, addTopic, deleteTopic, getDeviceConfig, addDeviceConfig, deleteDeviceConfig, publishMessage } from '../api'
import { HiOutlinePlus, HiOutlineTrash, HiOutlinePaperAirplane } from 'react-icons/hi'

export default function MQTTConfigPanel({ deviceId }) {
  const [topics, setTopics] = useState([])
  const [configs, setConfigs] = useState([])
  const [newTopic, setNewTopic] = useState('')
  const [newTopicType, setNewTopicType] = useState('subscribe')
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [pubTopic, setPubTopic] = useState('')
  const [pubPayload, setPubPayload] = useState('{}')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (deviceId) {
      loadData()
    }
  }, [deviceId])

  const loadData = async () => {
    try {
      const [topicRes, configRes] = await Promise.all([
        getTopics(deviceId),
        getDeviceConfig(deviceId),
      ])
      setTopics(topicRes.data)
      setConfigs(configRes.data)
      setPubTopic(`device/${deviceId}/config`)
    } catch (err) {
      console.error('Failed to load MQTT data', err)
    }
  }

  const handleAddTopic = async () => {
    if (!newTopic.trim()) return
    try {
      await addTopic({ device_id: deviceId, topic: newTopic, type: newTopicType })
      setNewTopic('')
      loadData()
    } catch (err) {
      alert('添加失败: ' + (err.response?.data?.detail || err.message))
    }
  }

  const handleDeleteTopic = async (id) => {
    try {
      await deleteTopic(id)
      loadData()
    } catch (err) {
      alert('删除失败')
    }
  }

  const handleAddConfig = async () => {
    if (!newKey.trim()) return
    try {
      await addDeviceConfig({ device_id: deviceId, key: newKey, value: newValue })
      setNewKey('')
      setNewValue('')
      loadData()
    } catch (err) {
      alert('添加失败')
    }
  }

  const handleDeleteConfig = async (id) => {
    try {
      await deleteDeviceConfig(id)
      loadData()
    } catch (err) {
      alert('删除失败')
    }
  }

  const handlePublish = async () => {
    if (!pubTopic.trim()) return
    setLoading(true)
    try {
      const payload = JSON.parse(pubPayload)
      await publishMessage({ device_id: deviceId, topic: pubTopic, payload })
      alert('发布成功')
    } catch (err) {
      alert('发布失败: ' + (err.response?.data?.detail || '请检查JSON格式'))
    } finally {
      setLoading(false)
    }
  }

  if (!deviceId) {
    return <div className="text-gray-500 text-center py-8">请先选择设备</div>
  }

  return (
    <div className="space-y-6">
      {/* Subscribe/Publish Topics */}
      <div className="cyber-card">
        <h3 className="text-cyber-blue font-semibold mb-4">订阅/发布 Topic 管理</h3>
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <input
            className="cyber-input flex-1"
            placeholder="输入 Topic (如 device/1/temperature)"
            value={newTopic}
            onChange={e => setNewTopic(e.target.value)}
          />
          <select
            className="cyber-input sm:w-32"
            value={newTopicType}
            onChange={e => setNewTopicType(e.target.value)}
          >
            <option value="subscribe">订阅</option>
            <option value="publish">发布</option>
          </select>
          <button onClick={handleAddTopic} className="cyber-btn-primary flex items-center justify-center gap-1">
            <HiOutlinePlus size={16} /> 添加
          </button>
        </div>

        {/* PC: table, Mobile: cards */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 border-b border-cyber-border">
                <th className="text-left py-2 px-2">Topic</th>
                <th className="text-left py-2 px-2">类型</th>
                <th className="text-right py-2 px-2">操作</th>
              </tr>
            </thead>
            <tbody>
              {topics.map(t => (
                <tr key={t.id} className="border-b border-cyber-border/30 hover:bg-white/5">
                  <td className="py-2 px-2 font-mono text-xs">{t.topic}</td>
                  <td className="py-2 px-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${t.type === 'subscribe' ? 'bg-cyber-blue/20 text-cyber-blue' : 'bg-cyber-purple/20 text-cyber-purple'}`}>
                      {t.type === 'subscribe' ? '订阅' : '发布'}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-right">
                    <button onClick={() => handleDeleteTopic(t.id)} className="text-red-400 hover:text-red-300 p-1 min-h-[44px] min-w-[44px]">
                      <HiOutlineTrash size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {topics.length === 0 && (
                <tr><td colSpan={3} className="py-4 text-center text-gray-500">暂无Topic</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-2">
          {topics.map(t => (
            <div key={t.id} className="flex items-center justify-between bg-cyber-deeper rounded-lg p-3">
              <div>
                <p className="font-mono text-xs text-gray-300">{t.topic}</p>
                <span className={`text-xs px-2 py-0.5 rounded mt-1 inline-block ${t.type === 'subscribe' ? 'bg-cyber-blue/20 text-cyber-blue' : 'bg-cyber-purple/20 text-cyber-purple'}`}>
                  {t.type === 'subscribe' ? '订阅' : '发布'}
                </span>
              </div>
              <button onClick={() => handleDeleteTopic(t.id)} className="text-red-400 p-2 min-h-[44px] min-w-[44px]">
                <HiOutlineTrash size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Device Config (Key-Value) */}
      <div className="cyber-card">
        <h3 className="text-cyber-purple font-semibold mb-4">设备配置 (Key-Value)</h3>
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <input className="cyber-input flex-1" placeholder="Key" value={newKey} onChange={e => setNewKey(e.target.value)} />
          <input className="cyber-input flex-1" placeholder="Value" value={newValue} onChange={e => setNewValue(e.target.value)} />
          <button onClick={handleAddConfig} className="cyber-btn-purple flex items-center justify-center gap-1">
            <HiOutlinePlus size={16} /> 添加
          </button>
        </div>
        <div className="space-y-2">
          {configs.map(c => (
            <div key={c.id} className="flex items-center justify-between bg-cyber-deeper rounded-lg p-3">
              <div className="flex-1 min-w-0">
                <span className="text-cyber-purple text-sm font-medium">{c.key}</span>
                <span className="text-gray-500 mx-2">=</span>
                <span className="text-gray-300 text-sm truncate">{c.value}</span>
              </div>
              <button onClick={() => handleDeleteConfig(c.id)} className="text-red-400 p-2 min-h-[44px] min-w-[44px] flex-shrink-0">
                <HiOutlineTrash size={16} />
              </button>
            </div>
          ))}
          {configs.length === 0 && <p className="text-gray-500 text-center py-2">暂无配置</p>}
        </div>
      </div>

      {/* MQTT Publish */}
      <div className="cyber-card">
        <h3 className="text-cyber-green font-semibold mb-4">发布 MQTT 消息</h3>
        <div className="space-y-3">
          <div>
            <label className="cyber-label">Topic</label>
            <input className="cyber-input" value={pubTopic} onChange={e => setPubTopic(e.target.value)} />
          </div>
          <div>
            <label className="cyber-label">Payload (JSON)</label>
            <textarea
              className="cyber-input font-mono text-sm"
              rows={4}
              value={pubPayload}
              onChange={e => setPubPayload(e.target.value)}
            />
          </div>
          <button onClick={handlePublish} disabled={loading} className="cyber-btn-green flex items-center justify-center gap-2 w-full sm:w-auto">
            <HiOutlinePaperAirplane size={16} />
            {loading ? '发布中...' : '发布消息'}
          </button>
        </div>
      </div>
    </div>
  )
}
