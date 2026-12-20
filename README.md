# 오늘의 핫딜 — 딱딜형 핫딜 사이트

쿠팡(쿠팡 파트너스)과 토스쇼핑(토스쇼핑 쉐어링크) 핫딜을 **할인율·가격 중심의 카드**로 보여 주는 개인용 정적 사이트입니다.
빌드 도구 없이 `index.html`, `styles.css`, `app.js`, `deals.json` 파일만으로 동작하며, GitHub Pages에 그대로 올려 바로 배포할 수 있습니다.

## 폴더 구조

```
hotdeal-site/
├─ index.html        # 페이지 뼈대 (상단 고지 문구 포함)
├─ styles.css        # 딱딜형 스타일 (밝은 배경 · 카드 · 할인율/가격 강조)
├─ app.js            # 설정(SITE_CONFIG) + 렌더링/필터/공유/카운트다운
├─ deals.json        # 핫딜 목록 데이터 (여기만 고치면 사이트가 바뀝니다)
├─ assets/           # 샘플 상품 일러스트 (SVG)
├─ .nojekyll         # GitHub Pages Jekyll 처리 건너뛰기용 빈 파일
└─ README.md
```

## 로컬에서 미리보기

`deals.json`을 `fetch`로 읽기 때문에 파일을 더블클릭(`file://`)해서 열면 목록이 보이지 않습니다. 간단한 로컬 서버로 확인하세요.

```bash
cd projects/hotdeal-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

## GitHub Pages 배포 방법

> 참고: 이 저장소는 GitHub Pages의 **사용자 사이트(user site)** 저장소 이름인 `saemi0517.github.io` 하나만 있으면 됩니다.
> 저장소 이름이 `saemi0517.github.io`이면 주소는 자동으로 `https://saemi0517.github.io/` 가 됩니다.

1. GitHub에서 공개(Public) 저장소 **`saemi0517.github.io`** 를 만듭니다. (README/라이선스는 추가하지 않아도 됩니다.)
2. 이 폴더의 파일 전체를 저장소 `main` 브랜치에 올립니다.

   ```bash
   cd projects/hotdeal-site
   git init -b main                 # (이미 git 저장소가 준비되어 있으면 생략)
   git add .
   git commit -m "딱딜형 핫딜 사이트 첫 배포"
   git remote add origin https://github.com/saemi0517/saemi0517.github.io.git
   git push -u origin main
   ```

   또는 GitHub 웹에서 저장소 → **Add file → Upload files** 로 파일을 끌어다 올려도 됩니다. (`.nojekyll` 같은 숨김 파일도 함께 올라가야 합니다.)

3. 저장소 → **Settings → Pages → Build and deployment**
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / **`/ (root)`** → **Save**
4. 1~2분 뒤 `https://saemi0517.github.io/` 에 접속해 페이지가 보이면 완료입니다.

> 브랜치 배포만 사용하므로 `.github/workflows/*.yml` 파일은 필요 없습니다. (워크플로 권한이 없는 GitHub 연결에서도 파일 push만으로 배포됩니다.)

## 새 핫딜 추가하기 — `deals.json`

`deals.json`의 `deals` 배열에 상품 객체를 추가하고 commit/push하면 사이트에 바로 반영됩니다. (별도 빌드 없음)

```json
{
  "updatedAt": "2026-12-21",
  "deals": [
    {
      "id": "coupang-20261221-001",
      "source": "coupang",
      "category": "생활용품",
      "title": "상품 이름을 여기에 그대로 적으세요",
      "image": "https://쇼핑몰이_제공한_이미지_URL",
      "imageAlt": "상품 이미지 설명",
      "price": 5990,
      "originalPrice": 12000,
      "discount": 50,
      "rating": 4.7,
      "reviews": 1200,
      "note": "한 줄 소개나 추천 이유 (선택)",
      "url": "https://파트너스_또는_쉐어링크로_발급받은_제휴_링크"
    }
  ]
}
```

### 필드 설명

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| `id` | 권장 | 상품 구분용 고유 문자열 (없으면 순번으로 자동 지정) |
| `source` | 필수 | `coupang`(또는 `쿠팡`) / `toss`(또는 `토스쇼핑`) — 상단 필터 탭과 배지가 이 값으로 정해집니다 |
| `title` | 필수 | 상품명 |
| `image` | 선택 | 상품 이미지 URL 또는 `assets/...` 경로. **자르지 않고** `object-fit: contain`으로 비율 그대로 표시합니다 |
| `imageAlt` | 선택 | 이미지 대체 텍스트 (없으면 상품명 사용) |
| `price` | 권장 | 현재 판매가(원, 숫자만) |
| `originalPrice` | 권장 | 정가/원가(원, 숫자만). 있으면 취소선과 "N원 아껴요" 표시 |
| `discount` | 선택 | 할인율(%). 없으면 `originalPrice`와 `price`로 자동 계산 |
| `rating` | 선택 | 평점 (예: `4.7`) |
| `reviews` | 선택 | 리뷰 수 (숫자) |
| `note` | 선택 | 카드 하단 한 줄 코멘트 |
| `url` | 필수 | 제휴 링크(쿠팡 파트너스 링크 또는 토스쇼핑 쉐어링크). `http(s)://` 주소가 아니거나 `isSample: true`면 링크 대신 안내 토스트가 뜹니다 |
| `isSample` | 샘플 전용 | `true`면 카드에 **샘플** 배지가 붙고, 실제 링크로 이동하지 않습니다 |
| `soldOut` | 선택 | `true`면 **품절** 배지 표시 |

- 맨 위 `updatedAt`은 `"YYYY-MM-DD"` 형식으로 적으면 상단 날짜 칩이 `12월 21일 기준`처럼 바뀝니다.
- 상단 통계(`최대 N% · 평균 N% 할인 · N개`)는 표시 중인 카드에서 자동 계산됩니다.
- 필터 탭(`전체 / 쿠팡 / 토스쇼핑`)의 개수도 자동으로 갱신됩니다.
- 샘플 카드(`isSample: true`)를 모두 지우고 실제 상품만 남기면, 상단의 "샘플 상품만 있어요" 안내도 자동으로 사라집니다.

## 사이트 제목·문구 바꾸기

`app.js` 맨 위의 `SITE_CONFIG`만 고치면 됩니다.

```js
const SITE_CONFIG = {
  title: "오늘의 핫딜",                 // 사이트 제목 (탭 제목·헤더·푸터)
  tagline: "돈 아끼는 소비, 딱딜",        // 헤더 한 줄 소개
  headlineMain: "오늘의 핫딜",           // 히어로 큰 제목 1번째 줄
  headlineAccent: "특가만 딱 골라봤어요", // 히어로 큰 제목 2번째 줄 (파란 강조)
  description: [
    "오늘 올라온 핫딜을 쿠팡·토스쇼핑에서 한곳에 모았어요.",
    "가격과 할인율은 각 쇼핑몰 페이지 기준이에요.",
  ],
  dealsUrl: "deals.json",
  countdownToMidnight: true,            // "오늘 자정까지 HH:MM:SS 남음" 표시 여부
};
```

`index.html`의 `<title>`과 `og:title`도 검색·공유 미리보기를 위해 같이 맞춰 두는 것을 권장합니다.

## 꼭 지켜야 할 규칙 (제휴 정책)

- **대가성 고지 문구는 항상 보여야 합니다.** `index.html`의 상단 고지 박스와 푸터에 아래 두 문구가 들어 있습니다. 문구를 지우거나 숨기지 마세요.
  - 쿠팡 파트너스: `이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.`
  - 토스쇼핑 쉐어링크: `이 콘텐츠는 토스쇼핑 쉐어링크 활동의 일환으로, 링크를 통한 구매가 발생하면 일정 수수료를 지급받습니다.`
- **토스쇼핑 쉐어링크 상품 이미지는 자르거나 편집하지 않습니다.** 쇼핑몰이 제공한 이미지 주소를 그대로 쓰고, 사이트 CSS는 `object-fit: contain`으로 원본 비율을 유지해 표시합니다. (이미지 위에 문구·로고를 덧붙이거나 필터를 넣지 마세요.)
- **링크는 각 제휴 프로그램에서 발급받은 링크만 사용합니다.** 샘플 카드의 `"url": "#"` 를 실제 상품 링크처럼 바꿔 두지 마세요.
- 쿠팡 파트너스는 **등록한 활동 페이지(사이트 주소)** 에서만 광고를 노출해야 합니다. 최종 승인 전이라면 파트너스 가이드의 활동 페이지 등록 절차를 확인하세요.
- 가격·재고·배송 조건은 바뀔 수 있으므로, 오래된 딜은 지우거나 `deals.json`에서 최신 목록으로 교체하세요.

## 나중에 자동화하려면

- 지금 구조는 **`deals.json`만 갱신해서 push하면 사이트가 자동 반영**되는 방식입니다.
- 쿠팡 파트너스 **오픈 API**(골드박스 `GET /products/goldbox`, 딥링크 `POST /deeplink` 등)는 쿠팡 파트너스 **최종 승인 회원**에게 열립니다. 최종 승인 후에는 매일 아침 골드박스 목록을 받아 `deals.json`을 새로 만들어 commit/push하는 자동화를 붙일 수 있습니다.
- API 키·딥링크는 브라우저(이 사이트)에 절대 넣지 말고, 별도의 비공개 환경(스케줄러/서버)에서만 사용하세요.
- 토스쇼핑 쉐어링크 상품은 각 상품의 쉐어링크 생성 기능으로 발급받은 링크/이미지를 `deals.json`에 넣는 방식이 가장 단순합니다.

## 샘플 카드 안내

배포 직후에는 `deals.json`에 **샘플 카드 3개**만 들어 있습니다.
- 카드 이미지 위에 **샘플** 배지가 붙고, 목록 위에 "지금은 화면 확인용 샘플 상품만 있어요" 안내가 표시됩니다.
- 샘플 카드의 버튼은 실제 링크로 이동하지 않고 안내 메시지만 띄웁니다.
- 이미지도 실제 상품 사진이 아닌 직접 만든 샘플 일러스트(`assets/*.svg`)입니다.
