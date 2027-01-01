// 지금 시각의 source of truth. Date.now()와 new Date()는 이 파일만 부릅니다.
// 7일 규칙을 시험할 때 시각을 바꿀 수 있어야 하기 때문입니다. 규칙과 SQL은 시각을 받아서 씁니다.
let fixed: Date | undefined

export const now = (): Date => new Date(fixed ?? Date.now())

/** TEST_MODE=1일 때 POST /api/v1/test/clock만 부릅니다. undefined를 주면 진짜 시각으로 돌아갑니다. */
export const setNowForTest = (time: Date | undefined): void => {
  fixed = time
}
