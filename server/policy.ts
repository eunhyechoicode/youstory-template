// 서비스 규칙에 나오는 숫자의 source of truth. secret이 아니고 어디서 실행해도 같으므로 저장소에 둡니다.
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const MB = 1024 * 1024

export const POLICY = {
  session: { lifetimeMs: 7 * 24 * HOUR },
  ranking: { windowMs: 168 * HOUR },
  scores: { top: 10 }, // 회차마다 보여 주는 게임 점수 순위
  badges: { newForMs: 168 * HOUR, popularTop: 3 },
  placement: { seriesPerRow: 10 },
  tags: { perSeries: 5, maxLength: 20 },
  series: { titleMax: 80, descriptionMax: 500 },
  episode: { titleMax: 80 },
  upload: { coverMaxBytes: 5 * MB, videoMaxBytes: 200 * MB },
  games: { minOutcomes: 2, maxOutcomes: 4, maxScore: 999, readyWithinMs: 10_000, playLifetimeMs: 10 * MINUTE },
  activityLog: { perPage: 50 },
  lists: { perPage: 50 }, // 장르 화면과 태그 화면
  hiding: { reasonMax: 200 },
} as const
