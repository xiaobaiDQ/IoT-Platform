import React from 'react'

export default function DeviceSelector({ devices, selectedId, onChange }) {
  return (
    <div>
      <label className="cyber-label">选择设备</label>
      <select
        className="cyber-input"
        value={selectedId || ''}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
      >
        <option value="">-- 请选择设备 --</option>
        {devices.map(d => (
          <option key={d.id} value={d.id}>
            {d.device_name} (ID: {d.id})
          </option>
        ))}
      </select>
    </div>
  )
}
