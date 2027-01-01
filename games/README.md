# games

게임 하나가 폴더 하나입니다. 폴더를 넣으면 게임이 늘어나고, 사이트의 코드는 고치지 않습니다.

```
games/
├ runner/   game.json (소개서)   index.html (게임)
└ pairs/    game.json            index.html
```

`game.json`에는 이름과 **나올 수 있는 결과**를 적습니다. `index.html`은 결과 중 하나를 골라 알려 줍니다. 약속은 [`server/games/README.md`](../server/games/README.md)에 있습니다.

`runner`와 `pairs`의 `game.json`은 이미 있습니다. `index.html`은 개발팀이 만듭니다.
