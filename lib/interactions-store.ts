// 共享的interactions存储模块
// 这个模块可以在服务器端和客户端之间共享interactions数组

interface Interaction {
  user_id: string
  timestamp: number
  stage: string
  input: any
  output: any
  api_calls: Array<{ endpoint: string; request: any; response: any }>
  story?: string
}

// 内存存储
let interactions: Interaction[] = []

// 导出函数来操作interactions
export function addInteraction(interaction: Omit<Interaction, 'timestamp'>): Interaction {
  const newInteraction: Interaction = {
    ...interaction,
    timestamp: Date.now(),
  }
  
  // 如果api_calls存在，尝试合并到最近的相同user_id和stage的interaction中（5秒内）
  if (interaction.api_calls && interaction.api_calls.length > 0) {
    const now = Date.now()
    const recentInteraction = interactions
      .filter(i => i.user_id === interaction.user_id && i.stage === interaction.stage)
      .filter(i => now - i.timestamp < 5000) // 5秒内的记录
      .sort((a, b) => b.timestamp - a.timestamp)[0] // 最新的

    if (recentInteraction) {
      // 合并API调用到现有记录
      recentInteraction.api_calls = [...(recentInteraction.api_calls || []), ...interaction.api_calls]
      return recentInteraction
    }
  }

  interactions.push(newInteraction)

  // 只保留最近1000条记录
  if (interactions.length > 1000) {
    interactions = interactions.slice(-1000)
  }

  return newInteraction
}

export function getInteractions(userId?: string): Interaction[] {
  let filteredInteractions = interactions

  if (userId) {
    filteredInteractions = interactions.filter(i => i.user_id === userId)
  }

  // 按时间倒序排列
  return filteredInteractions.sort((a, b) => b.timestamp - a.timestamp)
}

export function clearInteractions(): void {
  interactions = []
}

// 直接记录API调用
export function logApiCallDirect(
  userId: string,
  stage: string,
  endpoint: string,
  request: any,
  response: any
): void {
  if (!userId) {
    console.warn('logApiCallDirect: No userId provided, skipping log')
    return
  }

  try {
    addInteraction({
      user_id: userId,
      stage: stage,
      input: {},
      output: {},
      api_calls: [
        {
          endpoint: endpoint,
          request: request,
          response: response,
        },
      ],
    })
    
    console.log('API call logged directly:', {
      userId,
      stage,
      endpoint,
    })
  } catch (error) {
    console.error('Error logging API call directly:', error)
  }
}

