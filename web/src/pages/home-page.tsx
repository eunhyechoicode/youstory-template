// 홈. 본보기로 장르를 읽어 보여 줍니다: 서버의 list_genres를 화면은 listGenres()로 부릅니다.
import { useLoaderData } from 'react-router'
import { Button } from '@/components'
import { listGenres } from '../api'

export async function loadHome() {
  const { data } = await listGenres()
  return data
}

export function HomePage() {
  const genres = useLoaderData<typeof loadHome>()
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">YouStory</h1>
      <p className="text-muted-foreground">영상 사이에 게임이 들어가는 작품</p>
      <ul>
        {genres.items.map((genre) => (
          <li key={genre.id}>
            {genre.name}: {genre.children.map((child) => child.name).join(', ')}
          </li>
        ))}
      </ul>
      <Button>시작</Button>
    </main>
  )
}
