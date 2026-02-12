


// 1. 함수를 window에 등록하여 HTML에서 접근 가능하게 함
window.handleLogout = function (event) {
  // 인라인 onclick에서 event를 넘겨주지 않아도 브라우저의 window.event를 참조할 수 있게 처리
  const e = event || window.event;
  if (e) e.preventDefault();

  if (!confirm("로그아웃 하시겠습니까?")) return;

  fetch("http://127.0.0.1:8081/api/common/logout", {
    method: "POST",
  })
    .then(res => res.json())
    .then(data => {
      // 서버에서 success: true를 주거나, 정상 응답이면 로컬 정보 삭제
      localStorage.removeItem("user");
      console.log("로컬 스토리지 삭제 완료");
      alert("로그아웃 되었습니다.");
      window.location.href = "index.html";
    })
    .catch(err => {
      console.error(err);
      // 서버 에러가 나더라도 클라이언트 로컬 스토리지는 지워주는 것이 사용자 경험에 좋습니다.
      localStorage.removeItem("user");
      window.location.href = "index.html";
    });
};

window.deleteUser = function (event) {
  // 인라인 onclick에서 event를 넘겨주지 않아도 브라우저의 window.event를 참조할 수 있게 처리
  const e = event || window.event;
  if (e) e.preventDefault();

  if (!confirm("회원 탈퇴를 하시겠습니까?")) return;

  fetch("http://127.0.0.1:8081/api/common/delete-user", {
    method: "DELETE",
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',

  })
    .then(res => res.json())
    .then(data => {
      // 서버에서 success: true를 주거나, 정상 응답이면 로컬 정보 삭제
      localStorage.removeItem("user");
      console.log("로컬 스토리지 삭제 완료");
      alert("회원탈퇴가 되었습니다.");
      window.location.href = "index.html";
    })
    .catch(err => {
      console.error(err);
      // 서버 에러가 나더라도 클라이언트 로컬 스토리지는 지워주는 것이 사용자 경험에 좋습니다.
      localStorage.removeItem("user");
      window.location.href = "index.html";
    });
};


document.querySelector("#mypage").addEventListener("click", (e) => {
  e.preventDefault();

  const mypageView = document.querySelector("#beforeLoginContainer");
  const user = JSON.parse(localStorage.getItem("user"));
  if (user == null) {
    mypageView.innerHTML = `<div class="d-flex" style="justify-content: space-between;">
                              <a href="./pages/login/login.html"" class="btn btn-lg rounded-4"
                                style="
                                  background: #0088FF; 
                                  width: 47%; 
                                  padding: 1rem; 
                                  color: #fff;
                                  font-weight: bold; 
                                  text-decoration: none; 
                                  font-size: 1rem; 
                                  display: flex; 
                                  align-items: center; 
                                  justify-content: center;"
                              >
                                로그인
                              </a>

                              <a href="./pages/signup/signup.html" class="btn btn-lg rounded-4"
                                style="
                                background: #999; 
                                width: 47%; 
                                padding: 1rem; 
                                color: #fff;
                                font-weight: bold; 
                                text-decoration: none; 
                                font-size: 1rem; 
                                display: flex; 
                                align-items: center; 
                                justify-content: center;"
                              >
                                회원가입
                              </a>
                            </div>`;
  } else if (user != null && user.ussocial == "Y") {
    window.location.href = "./pages/mypage/socialpage.html";
  } else if (user != null && user.ussocial == "N") {
      // 모든 요소를 감싸는 div 추가함
      mypageView.innerHTML = `
                            <div class="d-flex flex-column h-100">

                              <div class="text-center" style="margin-bottom: 2rem;">
                                <h3 style="color: #0088FF; font-weight: bold; margin-bottom: 5px;">
                                  ${user.usname || '사용자'}님, 환영합니다!
                                </h3>
                                <p style="color: #999; font-size: 0.9rem; margin: 0;">
                                  ${user.usemail ||'email@email.com'}
                                </p>
                              </div>

                              <div class="d-flex flex-column"
                                style="justify-content: space-between; gap: 0.6rem"
                              >
                                <a href="./pages/mypage/my-review.html" class="btn btn-lg rounded-4"
                                  style="
                                    background: #0088FF; 
                                    width: 100%; 
                                    padding: .9rem; 
                                    color: #fff;
                                    font-weight: bold; 
                                    text-decoration: none; 
                                    font-size: 1rem; 
                                    display: flex; 
                                    align-items: center; 
                                    justify-content: center;"
                                >
                                  리뷰보기
                                </a>

                                <a href="./pages/login/changePassword.html" class="btn btn-lg rounded-4"
                                  style="
                                    background: #999; 
                                    width: 100%; 
                                    padding: .9rem; 
                                    color: #fff;
                                    font-weight: bold; 
                                    text-decoration: none; 
                                    font-size: 1rem; 
                                    display: flex; 
                                    align-items: center; 
                                    justify-content: center;"
                                >
                                  비밀번호 변경하기
                                </a>
                              </div>
                            
                              <div onclick="handleLogout()" class="d-flex mt-3"
                                style="
                                  justify-content: center;
                                  align-items: center;
                                  margin-top: auto; "
                              >
                                <a
                                  style="
                                    text-decoration: none;
                                    width: 40%;
                                    text-align: center;
                                    font-size: .8rem;
                                    color: #999;
                                    display: block;
                                    cursor: pointer;"
                                >
                                  로그아웃
                                </a>

                                <span style=" color: #ccc; font-size: .8rem;">
                                  |
                                </span>

                                <a onclick="deleteUser()"
                                  style=";
                                    text-decoration: none;
                                    width: 40%;
                                    text-align: center;
                                    font-size: .8rem;
                                    color: #FF3B30;
                                    display: block;
                                    cursor: pointer;"
                                >
                                  회원탈퇴하기
                                </a>

                              </div>

                            </div>`;
                            // 비밀번호 변경하기는 리뷰보기를 그대로 복붙해서 a 필요 없으면 태그 바꿔야 됨
  }
});