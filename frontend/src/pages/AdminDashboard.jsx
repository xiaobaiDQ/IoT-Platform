import React, { useState } from 'react'
import { HiOutlineUsers, HiOutlineChip, HiOutlineChartBar, HiOutlineLightningBolt, HiOutlineRefresh } from 'react-icons/hi'
import UserManager from '../components/UserManager'
import AdminDeviceManager from '../components/AdminDeviceManager'
import AdminDataMonitor from '../components/AdminDataMonitor'
import AdminMQTTDebug from '../components/AdminMQTTDebug'
import SystemUpgradePanel from '../components/SystemUpgradePanel'

const TABS = [
  { key: 'users', label: '用户管理', icon: HiOutlineUsers },
  { key: 'devices', label: '设备管理', icon: HiOutlineChip },
  { key: 'monitor', label: '数据监控', icon: HiOutlineChartBar },
  { key: 'debug', label: 'MQTT调试', icon: HiOutlineLightningBolt },
  { key: 'upgrade', label: '系统升级', icon: HiOutlineRefresh },
]

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('users')

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-cyber-blue cyber-glow-text">IoT 管理后台</h2>

      {/* Tab bar */}
      <div className="flex gap-1 border-b border-cyber-border pb-2 overflow-x-auto">
        {TABS.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                flex items-center gap-1.5 px-3 py-2.5 rounded-t-lg text-sm font-medium
                transition-all duration-200 whitespace-nowrap min-h-[44px]
                ${activeTab === tab.key
                  ? 'bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/30 border-b-transparent'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }
              `}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      {activeTab === 'users' && <UserManager />}
      {activeTab === 'devices' && <AdminDeviceManager />}
      {activeTab === 'monitor' && <AdminDataMonitor />}
      {activeTab === 'debug' && <AdminMQTTDebug />}
      {activeTab === 'upgrade' && <SystemUpgradePanel />}
    </div>
  )
}
