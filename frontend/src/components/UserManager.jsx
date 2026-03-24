import React, { useState, useEffect } from 'react'
import { getUsers, createUser, deleteUser } from '../api'
import { HiOutlinePlus, HiOutlineTrash, HiOutlineShieldCheck, HiOutlineUser } from 'react-icons/hi'

export default function UserManager() {
  const [users, setUsers] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const res = await getUsers()
      setUsers(res.data)
    } catch (err) {
      console.error('Failed to load users', err)
    }
  }

  const handleCreate = async () => {
    if (!username.trim() || !password.trim()) return
    setLoading(true)
    try {
      await createUser({ username, password, role })
      setUsername('')
      setPassword('')
      setRole('user')
      loadUsers()
    } catch (err) {
      alert('创建失败: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('确认删除该用户？')) return
    try {
      await deleteUser(id)
      loadUsers()
    } catch (err) {
      alert('删除失败: ' + (err.response?.data?.detail || err.message))
    }
  }

  return (
    <div className="space-y-6">
      {/* Create user form */}
      <div className="cyber-card">
        <h3 className="text-cyber-blue font-semibold mb-4">创建用户</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            className="cyber-input"
            placeholder="用户名"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            className="cyber-input"
            type="password"
            placeholder="密码"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <select className="cyber-input" value={role} onChange={e => setRole(e.target.value)}>
            <option value="user">普通用户</option>
            <option value="admin">管理员</option>
          </select>
          <button
            onClick={handleCreate}
            disabled={loading}
            className="cyber-btn-primary flex items-center justify-center gap-2"
          >
            <HiOutlinePlus size={16} />
            {loading ? '创建中...' : '创建'}
          </button>
        </div>
      </div>

      {/* User list */}
      <div className="cyber-card">
        <h3 className="text-cyber-purple font-semibold mb-4">用户列表</h3>
        <div className="space-y-2">
          {users.map(u => (
            <div key={u.id} className="flex items-center justify-between bg-cyber-deeper rounded-lg p-3 md:p-4">
              <div className="flex items-center gap-3">
                {u.role === 'admin' ? (
                  <HiOutlineShieldCheck size={20} className="text-cyber-purple" />
                ) : (
                  <HiOutlineUser size={20} className="text-gray-400" />
                )}
                <div>
                  <p className="text-gray-200 font-medium">{u.username}</p>
                  <p className={`text-xs ${u.role === 'admin' ? 'text-cyber-purple' : 'text-gray-500'}`}>
                    {u.role === 'admin' ? '管理员' : '普通用户'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(u.id)}
                className="text-red-400 hover:text-red-300 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <HiOutlineTrash size={18} />
              </button>
            </div>
          ))}
          {users.length === 0 && (
            <p className="text-gray-500 text-center py-4">暂无用户</p>
          )}
        </div>
      </div>
    </div>
  )
}
