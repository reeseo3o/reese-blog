# Reese-logs

## 기술 스택

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **CMS**: Notion API
- **Comments**: Giscus
- **Animation**: Framer Motion
- **3D**: OGL (WebGL library)

## 시작하기

### 환경 설정

Node.js 26 LTS와 pnpm 10.23.0을 사용합니다. asdf를 사용한다면 `.tool-versions`에 지정된 Node.js 버전을 설치하세요.

```bash
# 의존성 설치
pnpm install

# 환경 변수 설정
cp .env.example .env.local
```

필수 환경 변수:

- `NOTION_TOKEN`: Notion API 토큰
- `NOTION_DATABASE_ID`: Notion 블로그 데이터베이스 ID
- `NEXT_PUBLIC_SITE_URL`: 사이트 URL
- `REVALIDATE_SECRET`: Notion 콘텐츠 캐시 재검증 endpoint 인증 토큰
- `GISCUS_REPO`: Giscus 댓글 저장소 (선택)

### 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

### Notion 조회와 장애 대응

빌드 중에는 Notion에 요청하지 않습니다. 홈과 사이트맵은 요청 시 렌더링합니다. 홈은 먼저 첫 화면을 보내고 최근 글이 준비되면 목록을 이어서 보냅니다.

- 데이터 소스 ID, 글 목록, 본문 블록을 Next.js 데이터 캐시에 1시간 보관합니다. 상세 페이지는 목록에서 slug로 글을 찾습니다. 같은 서버 인스턴스에서 같은 키로 진행 중인 조회는 한 번만 실행합니다.
- 읽기 요청은 429, 일시적 서버 오류(500, 502, 503, 504), 네트워크 오류에 최대 두 번 재시도합니다. 각 API 호출의 대기와 재시도에 합계 15초를 할당합니다. 429의 `Retry-After`가 남은 시간을 넘으면 조기에 재호출하지 않습니다. 대기 시간은 인스턴스 간에 공유되지 않습니다.
- 캐시 갱신 실패 시 빈 목록을 저장하지 않습니다. 사용할 캐시가 없으면 홈에는 오류 안내를 표시하고 사이트맵은 불완전한 XML 대신 5xx를 반환합니다.

### Notion 콘텐츠 캐시 재검증

게시글을 발행하거나 수정한 뒤 캐시를 즉시 갱신하려면 다음 endpoint를 호출합니다.

```bash
curl -X POST https://your-domain.com/api/revalidate \
  -H "Authorization: Bearer $REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"slug":"post-slug"}'
```

본문 없이 호출하면 전체 게시글 목록과 상세 페이지 캐시를 재검증합니다.

## 스크립트

```bash
pnpm dev      # 개발 서버 실행
pnpm build    # 프로덕션 빌드
pnpm start    # 프로덕션 서버 실행
pnpm lint     # ESLint 실행
pnpm test     # 단위 테스트
pnpm test:notion-build  # Notion 429 모의 환경에서 프로덕션 빌드 및 장애 대응 검사
pnpm format   # Prettier 포맷팅
```

## 프로젝트 구조

```
src/
├── app/              # Next.js App Router 페이지
│   ├── blog/        # 블로그 페이지
│   ├── about/       # About 페이지
│   └── projects/    # 프로젝트 페이지
├── components/       # 재사용 가능한 컴포넌트
├── lib/             # 유틸리티 및 API 함수
└── data/            # 정적 데이터

```

## 라이센스

MIT
