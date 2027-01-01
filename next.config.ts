import type { NextConfig } from 'next'

// next dev는 켤 때마다 AGENTS.md에 자기 안내문을 덧붙입니다. 그중 하나는 버전을 올리라는 알림을 따르라고 해서
// "버전을 바꾸지 않는다"는 우리 규칙과 어긋납니다. AGENTS.md는 우리가 쓴 것만 있도록 둘 다 끕니다.
const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
