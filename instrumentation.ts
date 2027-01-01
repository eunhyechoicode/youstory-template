// Next.js가 서버를 켤 때 한 번 부르는 파일입니다. 하는 일은 server/start.ts에 있습니다.
export async function register(): Promise<void> {
  // NEXT_RUNTIME은 우리 설정이 아니라 Next.js가 알려 주는 값입니다. Node에서 실행될 때만 서버를 시작합니다.
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { start } = await import('./server/start.ts')
  await start()
}
