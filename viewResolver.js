// 전역 변수로 모달 객체 선언 (페이지 로드 시 초기화 필요)
let logoutConfirmModal, logoutSuccessModal;
let deleteConfirmModal, deleteSuccessModal;

document.addEventListener("DOMContentLoaded", () => {
  // HTML에 작성된 ID를 기준으로 모달 객체 생성
  logoutConfirmModal = new bootstrap.Modal(document.getElementById('logoutConfirmModal'));
  logoutSuccessModal = new bootstrap.Modal(document.getElementById('logoutSuccessModal'));
  deleteConfirmModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
  deleteSuccessModal = new bootstrap.Modal(document.getElementById('deleteSuccessModal'));

  // 완료 모달 닫힐 때 이동 설정
  document.getElementById('logoutSuccessModal').addEventListener('hidden.bs.modal', () => location.href = "index.html");
  document.getElementById('deleteSuccessModal').addEventListener('hidden.bs.modal', () => location.href = "index.html");
});

// 1. 로그아웃 함수
window.handleLogout = function (event) {
  const e = event || window.event;
  if (e) e.preventDefault();

  // 브라우저 confirm 대신 커스텀 확인 모달 띄우기
  logoutConfirmModal.show();

  // 모달 안의 '네' 버튼 클릭 이벤트 (한 번만 실행되도록 처리)
  document.getElementById('btnConfirmLogout').onclick = function () {
    logoutConfirmModal.hide();

    fetch("http://127.0.0.1:8081/api/common/logout", {
      method: "POST",
      credentials: "include" // 세션 처리를 위해 추가 권장
    })
      .then(() => {
        localStorage.removeItem("user");
        logoutSuccessModal.show(); // 성공 완료 모달
        location.href = "/index.html";
      })
      .catch(err => {
        console.error(err);
        localStorage.removeItem("user");
      });
  };

};

// 2. 회원탈퇴 함수
window.deleteUser = function (event) {
  const e = event || window.event;
  if (e) e.preventDefault();

  // 커스텀 확인 모달 띄우기
  deleteConfirmModal.show();

  document.getElementById('btnConfirmDelete').onclick = function () {
    deleteConfirmModal.hide();

    fetch("http://127.0.0.1:8081/api/common/delete-user", {
      method: "DELETE",
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    })
      .then(res => {
        if (res.ok) {
          localStorage.removeItem("user");
          deleteSuccessModal.show(); // 성공 완료 모달
          location.href = "/index.html";
        }
      })
      .catch(err => {
        console.error(err);
        localStorage.removeItem("user");
      });
  };
};

// 아래 document.querySelector("#mypage").addEventListener 부분은 
// 요청하신 대로 절대 건드리지 마세요. (그대로 두시면 됩니다.)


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
                                  ${user.uname}님, 환영합니다!
                                </h3>
                                <p style="color: #999; font-size: 0.9rem; margin: 0;">
                                  ${user.uemail}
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
                            
                              <div class="d-flex mt-3"
                                style="
                                  justify-content: center;
                                  align-items: center;
                                  margin-top: auto; "
                              >
                                <a
                                  onclick="handleLogout()"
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