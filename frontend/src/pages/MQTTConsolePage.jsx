import React, { useState, useEffect } from 'react'
import { getDevices } from '../api'
import DeviceSelector from '../components/DeviceSelector'
import MQTTConfigPanel from '../components/MQTTConfigPanel'
import DataDashboard from '../components/DataDashboard'

export default function MQTTConsolePage() {
  const [devices, setDevices] = useState([])
  const [selectedDevice, setSelectedDevice] = useState(null)

  useEffect(() => {
    loadDevices()
  }, [])

  const loadDevices = async () => {
    try {
      const res = await getDevices()
      setDevices(res.data)
      if (res.data.length > 0 && !selectedDevice) {
        setSelectedDevice(res.data[0].id)
      }
    } catch (err) {
      console.error('Failed to load devices', err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-cyber-blue cyber-glow-text">MQTT 控制台</h2>
        <div className="w-full sm:w-64">
          <DeviceSelector devices={devices} selectedId={selectedDevice} onChange={setSelectedDevice} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: MQTT Config */}
        <div>
          <MQTTConfigPanel deviceId={selectedDevice} />
        </div>

        {/* Right: Real-time Data */}
        <div>
          <DataDashboard deviceId={selectedDevice} />
        </div>
      </div>
    </div>
  )
}
