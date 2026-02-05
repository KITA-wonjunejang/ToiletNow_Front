# 토일렛나우 프로젝트의 FRONTEND Github입니다.

## 폴더 설명

<<<<<<< HEAD
\*\*차후 변경 사항 생기면 반드시 하단 작성 부탁드립니다!##
=======
**차후 변경 사항 생기면 반드시 하단 작성 부탁드립니다!**
>>>>>>> a6fffd65df0c43b528c068403b853178e3366c76

- assets:
  - images) 이미지가 들어갈 폴더
  - fonts) 폴트 저장할 폴더
- styles:
  - base.css: reset, 공통 css
  - layout.css: header 레이아웃
  - components.css: button, form같은 공통 컴포넌트 스타일
- components:
  - ui) 공통으로 사용하는 디자인 마크업이 들어가는 폴더
    - ex) button, form....
  - layout) 레이아웃 마크업이 들어가는 폴더
    - ex) header, sidebar
- pages: 작업하는 페이지가 들어가는 폴더
  - ex) pages/review : 리뷰 페이지가 들어가는 폴더.
- scripts: js 파일들은 전부 여기에 들어갑니다.
  - ex) include.js (fetch로 만들어둔 디자인 마크업 include 구현)
  - api) api 호출 모아두는 폴더
    - ex) reviews.js : review api 호출 js

## Git guide

! 작업을 시작하기 전에 무조건 **_git pull_** 원격 저장소의 데이터를 로컬 저장소에 최신화합니다.
(이 과정을 건너뛰고 커밋(commit)하면 푸시(push)할 때 충돌이 발생)

! master branch 절대 건드리지 마세요.
!! git 관련 문제 발생시 선보고 후해결 부탁드립니다.. - git 작업 중 꼬였는데 알리지 않고 혼자 해결하려다 다른분들 push하시면 문제가 생길 수 있습니다. 반드시 먼저 알려주셔서 문제 해결 전에 다른 분들의 push를 막아주세요.

1. git clone https://github.com/ToiletNowPj/ToiletNow_Front.git
   - github 저장소 clone 받아오는 코드. git bash에 입력하세요.

2. 작업 전, develop 브랜치에서 자신의 브랜치를 새로 만드세요.
    - 브랜치 명명규칙:
        - feature/작업내용, fix/버그내용, design/디자인작업, 2-1. 브랜치 상태 확인 명령어들 (꼭 확인!)
    - 2.1 브랜치 상태 확인 명령어들
        - git branch          # 현재 브랜치 위치 확인 (* 표시된 게 현재)
        - git status          # 작업 상태 및 .git 폴더 위치 확인
        - git log --oneline   # 최근 커밋들 확인

    - 2-2. 브랜치 생성 순서 (복붙해서 쓰세요)
        - git checkout develop           # develop으로 이동
        - git pull origin develop        # 최신 내용 가져오기
        - git checkout -b feature/내용   # 새 브랜치 생성+이동
        - git push -u origin feature/내용 # 원격에 푸시 (처음 한 번만)

3. 커밋 작성 규칙
    - 커밋 보고 무슨 작업할 수 있는지 한눈에 알 수 있게 작성해주세요.
    - git add .
    - git commit -m "feat: 리뷰 페이지 추가"  # 기능 추가
    - git commit -m "bugfix: 버튼 호버 버그 수정" # 버그 수정
    - git commit -m "style: CSS 들여쓰기 정리"  # 스타일 변경
    - git commit -m "chore: 폴더 구조 정리"    # 기타


4. 작업 내용 병합법
    - git checkout develop           # develop으로 돌아가기
    - git pull origin develop        # 최신 가져오기
    - git checkout feature/내용      # 내 브랜치로 이동
    - git push origin feature/내용   # 최종 푸시
    - 이후 github 가셔서 merge 하시면 됩니다.

5. git flow 예시
    1. git checkout develop
    2. git pull origin develop
    3. git checkout -b feature/review/reviewapi
    4. git add .
    5. git commit -m "feat: review 페이지 api 연동"
    6. git push -u origin feature/review/reviewapi // -u는 최초에만 붙입니다.
    7. git add .
    8. git commit -m "fix: review api 연동 오류 해결"
    9. git push origin feature/review/reviewapi
    -- 이후 github에서 merge--
    10. git checkout develop // develop 브랜치로 이동
    11. git pull origin develop // 병합됐는지 확인 가능

예상질문

1. Conflict 발생했어요
    -  같은 부분 여러명 작업시 자주 발생
    -  타인 파트 or 협업 파트 작업시 같은 팀원들이 해당 파일 작업하고 있나 확인해주세요
    -  같이 파일 보면서 어느 부분 수정하고, 유지할지 확인하시면 됩니다

2. master 브랜치로 작업했어요

- 1. 임시 브랜치로 백업 (중요!)
    - git checkout -b backup/wrong-master-work

- 2. develop으로 이동해서 새 브랜치 생성
    - git checkout develop
    - git pull origin develop
    - git checkout -b feature/정상적인이름

- 3. 백업 브랜치에서 파일 복사
    - git checkout backup/wrong-master-work -- 파일명
    - git add .
    - git commit -m "feat: 복구한 작업 내용"
    - git push -u origin feature/정상적인이름

master 브랜치 제가 막을거긴 한데.. 혹시 master로 작업되신다면 위 따라하시고 해결 안되시면 연락주세요

3. git push가 안돼요
    - "Updates were rejected" 에러
    - git pull origin develop --rebase  # 먼저 최신 가져오기
    - 충돌 해결 후
    - git push origin feature/내브랜치

4. 브랜치 이름 잘못 만들었어요
    - git branch -m feature/잘못된이름 feature/올바른이름
    - git push origin :feature/잘못된이름  # 원격 삭제
    - git push -u origin feature/올바른이름 # 새 이름 푸시

5. 저 지금 무슨 브랜치에서 작업중인가요
    - vscode terminal 가시면 폴더경로 옆에 보입니다!
