"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Users, MessageSquare, Activity, Clock, TrendingUp, FileText, Zap, Trash2 } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

interface Interaction {
  user_id: string
  timestamp: number
  stage: string
  input: any
  output: any
  api_calls: Array<{ endpoint: string; request: any; response: any }>
  story?: string
}

interface DashboardProps {
  onBack: () => void
}

export default function Dashboard({ onBack }: DashboardProps) {
  const [interactions, setInteractions] = useState<Interaction[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [showClearDialog, setShowClearDialog] = useState(false)
  const [clearPassword, setClearPassword] = useState("")

  useEffect(() => {
    fetchInteractions()
    const interval = setInterval(fetchInteractions, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [selectedUserId])

  const fetchInteractions = async () => {
    try {
      const url = selectedUserId
        ? `/api/interactions?user_id=${selectedUserId}`
        : '/api/interactions'

      const response = await fetch(url)
      const data = await response.json()
      setInteractions(data.interactions || [])
    } catch (error) {
      console.error("Error fetching interactions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const uniqueUsers = Array.from(
    new Set(interactions.map(i => i.user_id))
  )

  // 分组功能：根据用户名分组（例如：Stark, halk, Rogers等）
  const groupedInteractions = useMemo(() => {
    const groups: Record<string, Interaction[]> = {}
    interactions.forEach(interaction => {
      if (!groups[interaction.user_id]) {
        groups[interaction.user_id] = []
      }
      groups[interaction.user_id].push(interaction)
    })
    // 按时间排序每个组内的交互
    Object.keys(groups).forEach(userId => {
      groups[userId].sort((a, b) => b.timestamp - a.timestamp)
    })
    return groups
  }, [interactions])

  const filteredInteractions = selectedUserId
    ? interactions.filter(i => i.user_id === selectedUserId)
    : interactions

  // 切换用户展开/折叠
  const toggleUserExpanded = (userId: string) => {
    setExpandedUsers(prev => {
      const newSet = new Set(prev)
      if (newSet.has(userId)) {
        newSet.delete(userId)
      } else {
        newSet.add(userId)
      }
      return newSet
    })
  }

  // Statistics
  const stats = useMemo(() => {
    const totalApiCalls = filteredInteractions.reduce((sum, i) => sum + (i.api_calls?.length || 0), 0)
    const stageCounts = filteredInteractions.reduce((acc, i) => {
      acc[i.stage] = (acc[i.stage] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    const recentActivity = filteredInteractions.filter(i => {
      const hoursAgo = (Date.now() - i.timestamp) / (1000 * 60 * 60)
      return hoursAgo < 24
    }).length

    return {
      totalInteractions: filteredInteractions.length,
      totalUsers: uniqueUsers.length,
      totalApiCalls,
      recentActivity,
      stageCounts,
    }
  }, [filteredInteractions, uniqueUsers.length])

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      character: "from-purple-500 to-pink-500",
      plot: "from-blue-500 to-cyan-500",
      structure: "from-indigo-500 to-purple-500",
      writing: "from-orange-500 to-red-500",
      review: "from-green-500 to-emerald-500",
    }
    return colors[stage] || "from-gray-500 to-gray-600"
  }

  const handleClearData = async () => {
    if (clearPassword !== 'yinyin2948') {
      toast.error("Incorrect password")
      return
    }

    try {
      const response = await fetch('/api/interactions?password=yinyin2948', {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        toast.success("All data cleared successfully")
        setInteractions([])
        setShowClearDialog(false)
        setClearPassword("")
      } else {
        toast.error(data.error || "Failed to clear data")
      }
    } catch (error) {
      console.error("Error clearing data:", error)
      toast.error("Failed to clear data")
    }
  }

  return (
    <div className="min-h-screen py-6 px-4 pb-16 bg-gradient-to-br from-indigo-100 via-purple-50 via-blue-50 to-cyan-50">
      <div className="max-w-[1920px] mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 flex-shrink-0">
              <Image
                src="/nicole指.png"
                alt="Nicole"
                fill
                className="object-contain"
                unoptimized
              />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Teacher Dashboard
              </h1>
              <p className="text-gray-600 font-medium">Monitor student-AI interactions and activity</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowClearDialog(true)}
              variant="outline"
              className="bg-red-50 border-2 border-red-300 hover:bg-red-100 text-red-700 shadow-lg"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Data
            </Button>
            <Button
              onClick={onBack}
              variant="outline"
              className="bg-white/80 backdrop-blur-lg border-2 border-purple-200 hover:bg-purple-50 shadow-lg"
            >
              ← Back
            </Button>
          </div>
        </div>

        {/* Clear Data Dialog */}
        {showClearDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-lg w-full mx-4 shadow-2xl">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Clear All Data</h2>
              <div className="flex items-start gap-4 mb-6">
                <div className="flex-1">
                  <p className="text-gray-600 mb-2">Please enter teacher password to confirm:</p>
                  <p className="text-orange-600 font-semibold text-sm">⚠️ Are you sure? This action cannot be undone!</p>
                </div>
                <div className="relative w-24 h-24 flex-shrink-0">
                  <Image
                    src="/nicolethinking.png"
                    alt="Nicole thinking"
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
              </div>
              <Input
                type="password"
                placeholder="Enter password"
                value={clearPassword}
                onChange={(e) => setClearPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleClearData()
                }}
                className="mb-6"
              />
              <div className="flex gap-3">
                <Button
                  onClick={handleClearData}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  Confirm Clear
                </Button>
                <Button
                  onClick={() => {
                    setShowClearDialog(false)
                    setClearPassword("")
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 rounded-2xl p-8 text-white shadow-2xl transform hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-3">
              <MessageSquare className="h-10 w-10" />
              <span className="text-4xl font-extrabold">{stats.totalInteractions}</span>
            </div>
            <p className="text-purple-100 font-semibold text-lg">Total Interactions</p>
            <p className="text-purple-200 text-sm mt-2">All student-AI conversations</p>
          </div>

          <div className="bg-gradient-to-br from-blue-400 via-cyan-500 to-teal-500 rounded-2xl p-8 text-white shadow-2xl transform hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-3">
              <Users className="h-10 w-10" />
              <span className="text-4xl font-extrabold">{stats.totalUsers}</span>
            </div>
            <p className="text-blue-100 font-semibold text-lg">Active Students</p>
            <p className="text-blue-200 text-sm mt-2">Students using the platform</p>
          </div>

          <div className="bg-gradient-to-br from-orange-400 via-red-500 to-pink-500 rounded-2xl p-8 text-white shadow-2xl transform hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-3">
              <Zap className="h-10 w-10" />
              <span className="text-4xl font-extrabold">{stats.totalApiCalls}</span>
            </div>
            <p className="text-orange-100 font-semibold text-lg">API Calls</p>
            <p className="text-orange-200 text-sm mt-2">Dify & Poe API requests</p>
          </div>

          <div className="bg-gradient-to-br from-green-400 via-emerald-500 to-teal-500 rounded-2xl p-8 text-white shadow-2xl transform hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-3">
              <Activity className="h-10 w-10" />
              <span className="text-4xl font-extrabold">{stats.recentActivity}</span>
            </div>
            <p className="text-green-100 font-semibold text-lg">Last 24 Hours</p>
            <p className="text-green-200 text-sm mt-2">Recent activity count</p>
          </div>
        </div>

        {/* Stage Distribution */}
        {Object.keys(stats.stageCounts).length > 0 && (
          <div className="mb-8 bg-gradient-to-br from-white to-purple-50 backdrop-blur-lg rounded-2xl p-8 border-2 border-purple-300 shadow-2xl">
            <h2 className="text-3xl font-extrabold mb-6 text-gray-800 flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              Activity by Stage
            </h2>
            <p className="text-gray-600 mb-6 font-medium">Distribution of student interactions across different story creation stages</p>
            <div className="flex flex-wrap gap-4">
              {Object.entries(stats.stageCounts).map(([stage, count]) => (
                <div
                  key={stage}
                  className={`bg-gradient-to-br ${getStageColor(stage)} rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-transform flex-1 min-w-[150px]`}
                >
                  <div className="text-4xl font-extrabold mb-2">{count}</div>
                  <div className="text-base font-bold capitalize">{stage}</div>
                  <div className="text-xs opacity-90 mt-1">
                    {Math.round((count / stats.totalInteractions) * 100)}% of total
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Statistics */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-8 border-2 border-indigo-200 shadow-xl">
            <h3 className="text-2xl font-bold mb-4 text-indigo-700">Average Interactions per Student</h3>
            <div className="text-5xl font-extrabold text-indigo-600 mb-2">
              {stats.totalUsers > 0 ? Math.round(stats.totalInteractions / stats.totalUsers) : 0}
            </div>
            <p className="text-gray-600 font-medium">Interactions per student account</p>
          </div>

          <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-8 border-2 border-pink-200 shadow-xl">
            <h3 className="text-2xl font-bold mb-4 text-pink-700">Average API Calls per Interaction</h3>
            <div className="text-5xl font-extrabold text-pink-600 mb-2">
              {stats.totalInteractions > 0 ? (stats.totalApiCalls / stats.totalInteractions).toFixed(1) : 0}
            </div>
            <p className="text-gray-600 font-medium">API efficiency metric</p>
          </div>
        </div>

        {/* Students List - Collapsible */}
        <div className="mb-6 bg-gradient-to-br from-white to-blue-50 backdrop-blur-lg rounded-2xl p-8 border-2 border-blue-300 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <label className="block text-2xl font-extrabold mb-2 text-gray-800">Students</label>
              <p className="text-gray-600 font-medium">Click on a student to view their interactions grouped by stage.</p>
            </div>
            <div className="bg-blue-100 rounded-xl px-4 py-2 border-2 border-blue-200">
              <span className="text-blue-700 font-bold text-lg">{uniqueUsers.length} Students</span>
            </div>
          </div>
          
          <div className="space-y-3">
            {uniqueUsers.map(userId => {
              const userInteractions = groupedInteractions[userId] || []
              const hasStory = userInteractions.some(i => i.story)
              const storyCount = userInteractions.filter(i => i.story).length
              const hasAi = userInteractions.some(i => i.api_calls && i.api_calls.length > 0)
              const isNoAi = userId === 'Rogers' || !hasAi
              const isExpanded = expandedUsers.has(userId)
              
              // 按阶段分组
              const interactionsByStage = userInteractions.reduce((acc, interaction) => {
                if (!acc[interaction.stage]) {
                  acc[interaction.stage] = []
                }
                acc[interaction.stage].push(interaction)
                return acc
              }, {} as Record<string, Interaction[]>)
              
              const stages = Object.keys(interactionsByStage)
              
              return (
                <div key={userId} className="bg-white rounded-xl border-2 border-blue-200 overflow-hidden">
                  {/* Student Header - Clickable */}
                  <button
                    onClick={() => toggleUserExpanded(userId)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{isExpanded ? "▼" : "▶"}</span>
                      <span className="text-xl font-bold text-gray-800">👤 {userId}</span>
                      {isNoAi ? (
                        <span className="bg-gray-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                          No AI
                        </span>
                      ) : (
                        <span className="bg-purple-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                          With AI
                        </span>
                      )}
                      {hasStory && (
                        <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                          {storyCount} story{storyCount > 1 ? 's' : ''}
                        </span>
                      )}
                      <span className="text-sm text-gray-500">
                        {userInteractions.length} interaction{userInteractions.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {stages.map(stage => (
                        <span
                          key={stage}
                          className={`px-2 py-1 rounded text-xs font-semibold bg-gradient-to-r ${getStageColor(stage)} text-white shadow-sm`}
                        >
                          {stage} ({interactionsByStage[stage].length})
                        </span>
                      ))}
                    </div>
                  </button>
                  
                  {/* Expanded Content - Grouped by Stage */}
                  {isExpanded && (
                    <div className="border-t-2 border-blue-100 bg-blue-50/50 p-6 space-y-6">
                      {stages.map(stage => (
                        <div key={stage} className="bg-white rounded-lg border-2 border-gray-200 p-4">
                          <h3 className={`text-lg font-bold mb-4 text-white px-4 py-2 rounded-lg inline-block bg-gradient-to-r ${getStageColor(stage)} shadow-lg`}>
                            {stage.toUpperCase()} ({interactionsByStage[stage].length})
                          </h3>
                          
                          <div className="space-y-4 mt-4">
                            {interactionsByStage[stage].map((interaction, idx) => (
                              <div key={idx} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center justify-between mb-3">
                                  <span className="text-sm font-semibold text-gray-600">
                                    {formatTime(interaction.timestamp)}
                                  </span>
                                  {interaction.story && (
                                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">
                                      Has Story
                                    </span>
                                  )}
                                </div>
                                
                                {/* Story Display */}
                                {interaction.story && (
                                  <div className="mb-3 bg-green-50 rounded-lg p-4 border border-green-200">
                                    <h4 className="font-bold text-sm text-green-700 mb-2">📖 Complete Story</h4>
                                    <pre className="text-xs whitespace-pre-wrap text-gray-800 max-h-48 overflow-auto bg-white p-3 rounded border border-green-200">
                                      {interaction.story}
                                    </pre>
                                    <div className="mt-2 text-xs text-green-600">
                                      {interaction.story.length} chars, ~{Math.ceil(interaction.story.split(/\s+/).filter(w => w.length > 0).length)} words
                                    </div>
                                  </div>
                                )}
                                
                                {/* AI Conversation */}
                                {interaction.input?.messages && Array.isArray(interaction.input.messages) && interaction.input.messages.length > 0 && (
                                  <div className="mb-3 bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                                    <h4 className="font-bold text-sm text-indigo-700 mb-2">💬 AI Conversation ({interaction.input.messages.length} messages)</h4>
                                    <div className="space-y-2 max-h-48 overflow-auto">
                                      {interaction.input.messages.slice(0, 3).map((msg: any, msgIdx: number) => (
                                        <div key={msgIdx} className="bg-white p-2 rounded text-xs">
                                          <span className="font-semibold">{msg.role === 'user' ? '👤 Student' : '🤖 AI'}:</span>
                                          <span className="ml-2 text-gray-700">{msg.content?.substring(0, 100)}...</span>
                                        </div>
                                      ))}
                                      {interaction.input.messages.length > 3 && (
                                        <div className="text-xs text-gray-500 text-center">
                                          ... and {interaction.input.messages.length - 3} more messages
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                                
                                {/* API Calls */}
                                {interaction.api_calls && interaction.api_calls.length > 0 && (
                                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                                    <h4 className="font-bold text-sm text-orange-700 mb-2">⚡ API Calls ({interaction.api_calls.length})</h4>
                                    <div className="space-y-2">
                                      {interaction.api_calls.map((apiCall, apiIdx) => (
                                        <div key={apiIdx} className="bg-white p-2 rounded text-xs">
                                          <span className="font-semibold text-orange-600">{apiCall.endpoint}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Old Interactions List - Hidden when using new collapsible design */}
        {selectedUserId && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12 text-gray-500 text-lg">Loading...</div>
            ) : filteredInteractions.length === 0 ? (
              <div className="text-center py-12 bg-white/80 backdrop-blur-lg rounded-2xl border-2 border-gray-200">
                <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 text-lg">No interactions yet</p>
              </div>
            ) : null}
          </div>
        )}
        
        {selectedUserId && filteredInteractions.length > 0 && (
          <div className="space-y-4">
            {filteredInteractions.map((interaction, index) => (
              <div
                key={index}
                className="bg-white/90 backdrop-blur-lg rounded-2xl p-6 border-2 border-gray-200 shadow-xl hover:shadow-2xl transition-shadow"
              >
                <div className="flex items-center justify-between mb-4 pb-4 border-b-2 border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className={`bg-gradient-to-r ${getStageColor(interaction.stage)} text-white px-4 py-2 rounded-xl font-bold text-sm`}>
                      {interaction.stage.toUpperCase()}
                    </div>
                    <div>
                      <span className="font-bold text-gray-800">Student: </span>
                      <span className="text-purple-600 font-semibold">{interaction.user_id}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Clock className="h-4 w-4" />
                    {formatTime(interaction.timestamp)}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-200">
                    <h4 className="font-bold mb-2 text-sm text-purple-700 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" /> Input
                    </h4>
                    <pre className="bg-white/80 p-3 rounded-lg text-xs overflow-auto max-h-32 border border-purple-100">
                      {JSON.stringify(interaction.input, null, 2)}
                    </pre>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border-2 border-blue-200">
                    <h4 className="font-bold mb-2 text-sm text-blue-700 flex items-center gap-2">
                      <Activity className="h-4 w-4" /> Output
                    </h4>
                    <pre className="bg-white/80 p-3 rounded-lg text-xs overflow-auto max-h-32 border border-blue-100">
                      {JSON.stringify(interaction.output, null, 2)}
                    </pre>
                  </div>
                </div>

                {/* 显示学生完整写作内容 */}
                {interaction.story && (
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border-3 border-green-300 mb-4 shadow-lg">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold text-lg text-green-700 flex items-center gap-2">
                        <FileText className="h-5 w-5" /> Complete Story by {interaction.user_id}
                      </h4>
                      <span className="text-xs text-green-600 bg-green-100 px-3 py-1 rounded-full font-semibold">
                        {interaction.stage === 'review' ? 'Final Story' : 'In Progress'}
                      </span>
                    </div>
                    <div className="bg-white/90 p-6 rounded-lg border-2 border-green-200 shadow-inner">
                      <pre className="text-sm whitespace-pre-wrap text-gray-800 font-serif leading-relaxed max-h-96 overflow-auto">
                        {interaction.story}
                      </pre>
                    </div>
                    <div className="mt-4 flex items-center gap-4 text-xs text-green-600">
                      <span>📊 Story Length: {interaction.story.length} characters</span>
                      <span>📝 Words: ~{Math.ceil(interaction.story.split(/\s+/).filter(w => w.length > 0).length)} words</span>
                    </div>
                  </div>
                )}

                {/* 显示AI对话内容 */}
                {interaction.input && typeof interaction.input === 'object' && interaction.input.messages && Array.isArray(interaction.input.messages) && interaction.input.messages.length > 0 && (
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border-2 border-indigo-200 mb-4">
                    <h4 className="font-bold mb-3 text-sm text-indigo-700 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" /> AI Conversation
                    </h4>
                    <div className="bg-white/80 p-4 rounded-lg border border-indigo-200 max-h-96 overflow-y-auto">
                      <div className="text-xs space-y-2">
                        {interaction.input.messages.map((msg: any, idx: number) => (
                          <div key={idx} className={`p-3 rounded-lg ${msg.role === 'user' ? 'bg-blue-50 border border-blue-200' : 'bg-purple-50 border border-purple-200'}`}>
                            <div className="font-semibold mb-1 text-indigo-700">
                              {msg.role === 'user' ? '👤 Student' : '🤖 AI'}:
                            </div>
                            <div className="text-gray-700 whitespace-pre-wrap">
                              {msg.content || JSON.stringify(msg)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {interaction.api_calls && interaction.api_calls.length > 0 && (
                  <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
                    <h4 className="font-bold mb-3 text-sm text-orange-700 flex items-center gap-2">
                      <Zap className="h-4 w-4" /> API Calls ({interaction.api_calls.length})
                    </h4>
                    <div className="space-y-3">
                      {interaction.api_calls.map((apiCall, apiIndex) => (
                        <div key={apiIndex} className="bg-white/80 p-4 rounded-lg border border-orange-200">
                          <div className="font-bold text-xs mb-2 text-orange-600">
                            {apiCall.endpoint}
                          </div>
                          <details className="text-xs">
                            <summary className="cursor-pointer text-orange-600 hover:text-orange-700 font-medium mb-2">
                              View Details
                            </summary>
                            <div className="mt-3 space-y-3">
                              <div>
                                <strong className="text-gray-700">Request:</strong>
                                <pre className="bg-gray-50 p-3 rounded mt-1 overflow-auto max-h-32 border border-gray-200">
                                  {JSON.stringify(apiCall.request, null, 2)}
                                </pre>
                              </div>
                              <div>
                                <strong className="text-gray-700">Response:</strong>
                                <pre className="bg-gray-50 p-3 rounded mt-1 overflow-auto max-h-32 border border-gray-200">
                                  {JSON.stringify(apiCall.response, null, 2)}
                                </pre>
                              </div>
                            </div>
                          </details>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

