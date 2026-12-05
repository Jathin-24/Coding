"use client"

import { useEffect, useState } from 'react'
import { testApi } from '@/lib/api'

export default function Home() {
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')
  const [currentTime, setCurrentTime] = useState<string>('')

  useEffect(() => {
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString())
    }, 1000)

    // Check API connection
    const checkApi = async () => {
      try {
        const isConnected = await testApi()
        setApiStatus(isConnected ? 'connected' : 'disconnected')
      } catch (error) {
        setApiStatus('disconnected')
      }
    }

    checkApi()
    const apiCheck = setInterval(checkApi, 5000) // Check every 5 seconds

    return () => {
      clearInterval(timer)
      clearInterval(apiCheck)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">CV</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">CloudVault</h1>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                apiStatus === 'connected' ? 'bg-green-500' : 
                apiStatus === 'disconnected' ? 'bg-red-500' : 'bg-yellow-500'
              }`}></div>
              <span className="text-sm text-gray-600">
                API: {apiStatus === 'connected' ? 'Connected' : 
                     apiStatus === 'disconnected' ? 'Disconnected' : 'Checking...'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to CloudVault
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Your intelligent cloud storage solution with AI-powered organization, 
            secure sharing, and seamless collaboration.
          </p>
          
          {/* Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="text-2xl mb-2">🚀</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Backend Server</h3>
              <p className="text-sm text-gray-600 mb-2">Node.js + Express + TypeScript</p>
              <div className="flex items-center justify-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  apiStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <span className="text-sm font-medium">
                  {apiStatus === 'connected' ? 'Running' : 'Stopped'}
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="text-2xl mb-2">⚡</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Frontend App</h3>
              <p className="text-sm text-gray-600 mb-2">Next.js 15 + Tailwind CSS</p>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-sm font-medium">Running</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="text-2xl mb-2">💾</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Database</h3>
              <p className="text-sm text-gray-600 mb-2">PostgreSQL + Prisma ORM</p>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <span className="text-sm font-medium">Ready</span>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-3xl mb-3">📁</div>
              <h4 className="font-medium text-gray-900">File Management</h4>
              <p className="text-sm text-gray-600 mt-1">Upload, organize, and manage your files</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-3xl mb-3">🤖</div>
              <h4 className="font-medium text-gray-900">AI Organization</h4>
              <p className="text-sm text-gray-600 mt-1">Automatic categorization and tagging</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-3xl mb-3">🔗</div>
              <h4 className="font-medium text-gray-900">Secure Sharing</h4>
              <p className="text-sm text-gray-600 mt-1">Password-protected file sharing</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-3xl mb-3">👥</div>
              <h4 className="font-medium text-gray-900">Collaboration</h4>
              <p className="text-sm text-gray-600 mt-1">Team workspaces and real-time sync</p>
            </div>
          </div>

          {/* API Endpoints */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mt-12">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">API Endpoints</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="text-left">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-mono">GET</span>
                  <code className="text-gray-600">/health</code>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-mono">GET</span>
                  <code className="text-gray-600">/api/test</code>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-mono">POST</span>
                  <code className="text-gray-600">/api/auth/login</code>
                </div>
              </div>
              <div className="text-left">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-mono">POST</span>
                  <code className="text-gray-600">/api/auth/register</code>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-mono">GET</span>
                  <code className="text-gray-600">/api/files</code>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-mono">POST</span>
                  <code className="text-gray-600">/api/files</code>
                </div>
              </div>
            </div>
          </div>

          {/* Current Time */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Current Time: {currentTime || new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
