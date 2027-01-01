import { Button } from '@/components/wrappers/button'

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">YouStory</h1>
      <p className="text-muted-foreground">영상 사이에 게임이 들어가는 작품</p>
      <Button>시작</Button>
    </main>
  )
}
