# Todo App

개인 할 일 목록 앱 — 할 일 추가/완료/삭제, 우선순위 설정, 진행률 통계를 제공하는 풀스택 웹 애플리케이션.

## Run & Operate

```bash
# 개발 서버 (Replit 워크플로우가 자동 실행, 직접 실행 시 아래 명령 사용)
pnpm --filter @workspace/api-server run dev       # API 서버 (port 8080, 경로 /api)
pnpm --filter @workspace/todo-app run dev         # 프론트엔드 (path /)

# 유지보수
pnpm run typecheck                                # 전체 타입 검사
pnpm --filter @workspace/api-spec run codegen    # OpenAPI → React 훅 + Zod 스키마 재생성
pnpm --filter @workspace/db run push             # DB 스키마 변경 반영 (dev 전용)
```

## Stack

- **모노레포**: pnpm workspaces, Node.js 24, TypeScript 5.9
- **프론트엔드**: React 18 + Vite, TanStack Query, shadcn/ui, wouter (라우팅)
- **백엔드**: Express 5
- **DB**: PostgreSQL + Drizzle ORM
- **유효성 검사**: Zod (`zod/v4`), `drizzle-zod`
- **API 코드 생성**: Orval (OpenAPI spec → React 훅 자동 생성)
- **빌드**: esbuild

## Where things live

```
artifacts/
  api-server/       # Express API 서버 — 진입점: src/routes/todos.ts
  todo-app/         # React 프론트엔드 — 진입점: src/App.tsx
  mockup-sandbox/   # 디자인 캔버스 (/__mockup)

lib/
  api-spec/         # OpenAPI 스펙 (소스 오브 트루스): openapi.yaml
  api-client-react/ # 자동 생성 React Query 훅 (codegen 결과물)
  api-zod/          # 자동 생성 Zod 스키마 (codegen 결과물)
  db/               # Drizzle ORM 클라이언트 + 스키마
    src/schema/todos.ts  # todos 테이블 정의 (소스 오브 트루스)
```

## Architecture decisions

- **Contract-first API**: OpenAPI 스펙(`lib/api-spec/openapi.yaml`)을 먼저 작성 → Orval로 React 훅과 Zod 스키마를 자동 생성. API 변경은 스펙부터 수정 후 `codegen` 실행.
- **외부 DB 전환**: `EXTERNAL_DATABASE_URL` 시크릿이 있으면 외부 DB, 없으면 Replit 내장 DB(`DATABASE_URL`) 자동 사용. 코드 변경 없이 시크릿만으로 DB 전환 가능.
- **경로 기반 라우팅**: 공유 리버스 프록시가 `/api` → API 서버, `/` → 프론트엔드로 라우팅. 서비스끼리 직접 포트를 참조하지 않음.
- **Zod 스키마는 codegen 결과물만 사용**: 라우트 핸들러에서 직접 Zod 스키마를 쓸 때 `@workspace/api-zod`에서 import. 이름은 `grep "^export " lib/api-zod/src/generated/api.ts`로 확인.

## Product

- **할 일 관리**: 항목 추가(제목 + 우선순위), 완료 토글, 수정, 삭제
- **필터**: 전체 / 진행 중 / 완료 탭으로 목록 전환
- **진행률 통계**: 전체/완료/미완료 수, 완료율 프로그레스 바 실시간 표시
- **우선순위**: low / medium / high 설정 및 표시

## Environment Variables

| 이름 | 필수 | 설명 |
|---|---|---|
| `DATABASE_URL` | ✅ | Replit 내장 PostgreSQL (자동 설정) |
| `EXTERNAL_DATABASE_URL` | 선택 | 외부 DB 연결 시 설정. 이 값이 있으면 내장 DB 대신 사용 |
| `SESSION_SECRET` | ✅ | 세션 서명용 시크릿 (자동 설정) |

> 시크릿 추가/확인: `Ctrl+K` → `Secrets`

## User preferences

- 코드에 시크릿/비밀번호를 하드코딩하지 않기 — 항상 `process.env`로 읽기
- 환경변수는 Replit Secrets UI에서 직접 관리

## Gotchas

- `lib/` 패키지를 변경한 뒤엔 `pnpm run typecheck:libs` 실행 — 안 하면 artifact에서 `Module has no exported member` 오류 발생
- OpenAPI 스펙 변경 시 반드시 `pnpm --filter @workspace/api-spec run codegen` 재실행
- 라우트에서 Zod 스키마 이름 추가할 때 이름을 직접 추측하지 말고 `grep "^export " lib/api-zod/src/generated/api.ts`로 확인
- 시크릿 추가/변경 후 API 서버 워크플로우 재시작해야 반영됨
- `pnpm run dev`를 워크스페이스 루트에서 실행하지 말 것 — 루트에 `dev` 스크립트 없음

## Pointers

- 모노레포 구조 및 TypeScript 설정 → `pnpm-workspace` skill
- API 라우트 추가 방법 → `.local/skills/pnpm-workspace/references/server.md`
- DB 스키마 추가 방법 → `.local/skills/pnpm-workspace/references/db.md`
- OpenAPI 코드 생성 → `.local/skills/pnpm-workspace/references/openapi.md`
