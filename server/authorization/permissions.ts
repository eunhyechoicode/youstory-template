// 역할과 권한의 source of truth. 이름은 이 파일에만 적고, 다른 곳은 여기서 가져다 씁니다.

/** 할 수 있는 일 하나. 자기 것에만 되는 일은 `:own`으로 끝납니다. */
export enum Permission {
  SeriesView = 'series:view',
  SeriesViewOwn = 'series:view:own',
  SeriesViewHidden = 'series:view_hidden',
  SeriesCreate = 'series:create',
  SeriesEditOwn = 'series:edit:own',
  SeriesHide = 'series:hide',
  GamePlay = 'game:play',
  GenreManage = 'genre:manage',
  HomeArrange = 'home:arrange',
  LogRead = 'log:read',
}

/** 권한을 담은 묶음. 한 사람이 여러 개를 가질 수 있습니다. */
export enum Role {
  Guest = 'guest',
  Member = 'member',
  Operator = 'operator',
}

/** 역할마다 담긴 권한. Role을 늘리고 여기에 빠뜨리면 타입 검사가 실패합니다. */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [Role.Guest]: [Permission.SeriesView, Permission.GamePlay],
  [Role.Member]: [Permission.SeriesCreate, Permission.SeriesViewOwn, Permission.SeriesEditOwn],
  [Role.Operator]: [
    Permission.SeriesViewHidden,
    Permission.SeriesHide,
    Permission.GenreManage,
    Permission.HomeArrange,
    Permission.LogRead,
  ],
}
