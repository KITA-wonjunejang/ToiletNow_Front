# 토일렛나우 프로젝트의 FRONTEND Github입니다.

## 폴더 설명

**차후 변경 사항 생기면 반드시 하단 작성 부탁드립니다!**

1. assets: 이미지, 폰트는 이 폴더에 들어갑니다.

- images) 이미지가 들어갈 폴더
- fonts) 폴트 저장할 폴더

2. styles: css 파일은 전부 여기에 들어갑니다.

- base.css: reset, 공통 css
- layout.css: header 레이아웃
- components.css: button, form같은 공통 컴포넌트 스타일

3. components: 공용으로 사용할 html이 들어갑니다.

- ui) 공통으로 사용하는 디자인 마크업이 들어가는 폴더
  - ex) button, form....
- layout) 레이아웃 마크업이 들어가는 폴더
  - ex) header, sidebar

4. pages: 작업하는 페이지가 들어가는 폴더. page가 될 html은 전부 여기에 들어갑니다.

- ex) pages/review : 리뷰 페이지가 들어가는 폴더.

5. scripts: js 파일들은 전부 여기에 들어갑니다.

- ex) include.js (fetch로 만들어둔 디자인 마크업 include 구현)
- api) api 호출 모아두는 폴더
  - ex) reviews.js : review api 호출 js
