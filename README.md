# 토일렛나우 프로젝트의 FRONTEND Github입니다.

## 폴더 구조

**차후 변경 사항 생기면 반드시 하단 작성 부탁드립니다!**

### 1. assets: 이미지, 폰트는 이 폴더에 들어갑니다.

- `images/` 이미지가 들어갈 폴더
- `fonts/` 폰트 저장할 폴더

### 2. styles: css 파일은 전부 여기에 들어갑니다.

- `base.css`: reset, 공통 css
- `layout.css`: header 레이아웃
- `components.css`: button, form 같은 공통 컴포넌트 스타일

### 3. components: 공용으로 사용할 html, 재사용 컴포넌트 js가 들어갑니다.

- `ui/` 공통으로 사용하는 디자인 마크업이 들어가는 폴더
  - ex) `button.html`, `form.html`, `reviewCard.js`
- `layout/` 레이아웃 마크업이 들어가는 폴더
  - ex) `header.html`, `sidebar.html`

### 4. pages: 작업하는 페이지가 들어가는 폴더. page가 될 html은 전부 여기에 들어갑니다.

- ex) `pages/mypage/` : 마이페이지 관련 페이지들이 들어가는 폴더
- ex) `pages/toilet/` : 화장실 관련 페이지들이 들어가는 폴더

### 5. scripts: api 호출, 로직 관련 js 파일들은 전부 여기에 들어갑니다.

- `api/` api 호출 모아두는 폴더
  - ex) `reviewApi.js` : review api 호출 js
- 페이지별 로직 파일
  - ex) `myReview.js` : 마이페이지 리뷰 페이지 로직
  - ex) `toiletReview.js` : 화장실 리뷰 페이지 로직

---

## 명명 규칙 (Naming Convention)

### 📁 폴더명

- **kebab-case** 사용
- 소문자 + 하이픈
- 예시: `my-page/`, `user-profile/`, `toilet-list/`

### 📄 파일명

#### HTML 파일

- **kebab-case** 사용
- 소문자 + 하이픈 + `.html`
- 예시: `review.html`, `user-profile.html`, `toilet-detail.html`

#### CSS 파일

- **kebab-case** 사용
- 소문자 + 하이픈 + `.css`
- 예시: `base.css`, `layout.css`, `review-card.css`

#### JavaScript 파일

- **camelCase** 사용
- 소문자로 시작, 단어 구분은 대문자
- 예시: `myReview.js`, `toiletReview.js`, `reviewApi.js`, `reviewCard.js`

#### 이미지/폰트 파일

- **kebab-case** 사용
- 소문자 + 하이픈
- 예시: `logo-icon.png`, `user-avatar.svg`, `noto-sans.ttf`

### 🔤 코드 내 명명 규칙

#### 변수/함수명

- **camelCase** 사용

```javascript
// ✅ Good
const userId = "123";
function fetchUserReviews() {}
async function initReviewPage() {}

// ❌ Bad
const user_id = "123";
function fetch_user_reviews() {}
```

#### CSS 클래스명

- **kebab-case** 사용

```css
/* ✅ Good */
.review-card {
}
.user-avatar {
}
.star-rating {
}

/* ❌ Bad */
.reviewCard {
}
.user_avatar {
}
.StarRating {
}
```

#### ID명

- **camelCase** 사용 (JavaScript에서 접근하기 편함)

```html
<!-- ✅ Good -->
<div id="reviewList"></div>
<span id="userName"></span>

<!-- ❌ Bad -->
<div id="review-list"></div>
<span id="user_name"></span>
```

## 작업 시 주의사항

1. **파일 생성 전 명명 규칙 확인**: 위 규칙에 맞게 파일명 작성
2. **폴더 구조 준수**: 파일 종류에 맞는 폴더에 배치
3. **README 업데이트**: 새로운 폴더나 주요 파일 추가 시 README에 문서화
4. **일관성 유지**: 팀원 모두가 같은 규칙을 따르도록 주의

---

## Git 커밋 메시지 규칙 (선택사항)

```
feat: 새로운 기능 추가
fix: 버그 수정
style: 코드 포맷팅, 세미콜론 누락 등 (기능 변경 없음)
refactor: 코드 리팩토링
docs: 문서 수정
chore: 빌드 업무, 패키지 매니저 설정 등
```

**예시:**

- `feat: 리뷰 카드 컴포넌트 추가`
- `fix: 마이페이지 리뷰 로딩 오류 수정`
- `style: reviewCard.js 코드 포맷팅`
