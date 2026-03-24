import React, { useState, useEffect } from 'react'
import { getDeviceFields, addDeviceField, deleteDeviceField } from '../api'
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi'

export default function DeviceFieldManager({ deviceId }) {
  const [fields, setFields] = useState([])
  const [fieldName, setFieldName] = useState('')
  const [fieldKey, setFieldKey] = useState('')
  const [unit, setUnit] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (deviceId) {
      loadFields()
    }
  }, [deviceId])

  const loadFields = async () => {
    try {
      const res = await getDeviceFields(deviceId)
      setFields(res.data)
    } catch (err) {
      console.error('Failed to load fields', err)
    }
  }

  const handleAdd = async () => {
    if (!fieldName.trim() || !fieldKey.trim()) return
    setLoading(true)
    try {
      await addDeviceField({
        device_id: deviceId,
        field_name: fieldName,
        field_key: fieldKey,
        unit: unit,
      })
      setFieldName('')
      setFieldKey('')
      setUnit('')
      loadFields()
    } catch (err) {
      alert('添加失败: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteDeviceField(id)
      loadFields()
    } catch (err) {
      alert('删除失败')
    }
  }

  if (!deviceId) {
    return <div className="text-gray-500 text-center py-4">请先选择设备</div>
  }

  return (
    <div className="cyber-card">
      <h3 className="text-cyber-purple font-semibold mb-4">传感器字段配置</h3>
      <p className="text-xs text-gray-500 mb-3">
        为设备定义数据字段，MQTT payload 中的 key 需与「字段Key」一致
      </p>

      {/* Add field form */}
      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          className="cyber-input flex-1"
          placeholder="显示名称 (如: 温度)"
          value={fieldName}
          onChange={e => setFieldName(e.target.value)}
        />
        <input
          className="cyber-input flex-1"
          placeholder="字段Key (如: temp)"
          value={fieldKey}
          onChange={e => setFieldKey(e.target.value)}
        />
        <input
          className="cyber-input sm:w-24"
          placeholder="单位 (如: °C)"
          value={unit}
          onChange={e => setUnit(e.target.value)}
        />
        <button
          onClick={handleAdd}
          disabled={loading}
          className="cyber-btn-purple flex items-center justify-center gap-1"
        >
          <HiOutlinePlus size={16} />
          {loading ? '添加中...' : '添加'}
        </button>
      </div>

      {/* Field list */}
      <div className="space-y-2">
        {fields.map(f => (
          <div key={f.id} className="flex items-center justify-between bg-cyber-deeper rounded-lg p-3">
            <div className="flex-1 min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-gray-200 font-medium">{f.field_name}</span>
              <span className="text-xs font-mono text-cyber-blue bg-cyber-blue/10 px-2 py-0.5 rounded">{f.field_key}</span>
              {f.unit && <span className="text-xs text-gray-400">{f.unit}</span>}
            </div>
            <button
              onClick={() => handleDelete(f.id)}
              className="text-red-400 hover:text-red-300 p-2 min-h-[44px] min-w-[44px] flex-shrink-0"
            >
              <HiOutlineTrash size={16} />
            </button>
          </div>
        ))}
        {fields.length === 0 && (
          <p className="text-gray-500 text-center py-2">暂无字段，请添加传感器字段</p>
        )}
      </div>
    </div>
  )
}
