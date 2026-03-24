import React, { useState } from 'react'
import UserManager from '../components/UserManager'
import SystemUpgradePanel from '../components/SystemUpgradePanel'
import { HiOutlineUsers, HiOutlineRefresh } from 'react-icons/hi'

const TABS = [
  { key: 'users', label: '用户管理', icon: HiOutlineUsers },
  { key: 'upgrade', label: '系统升级', icon: HiOutlineRefresh },
]

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('users')

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-cyber-blue cyber-glow-text">系统管理</h2>

      {/* Tab bar */}
      <div className="flex gap-2 border-b border-cyber-border pb-2 overflow-x-auto">
        {TABS.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm font-medium
                transition-all duration-200 whitespace-nowrap min-h-[44px]
                ${activeTab === tab.key
                  ? 'bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/30 border-b-transparent'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }
              `}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      {activeTab === 'users' && <UserManager />}
      {activeTab === 'upgrade' && <SystemUpgradePanel />}
    </div>
  )
}
