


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
    mypageView.innerHTML = `
      <div class="container-fluid d-flex p-0 space-between">
        <a href="./pages/login/login.html" class="btn btn-primary btn-lg rounded-4 p-3 my-5 w-75 me-3">로그인</a>
        <a href="./pages/signup/signup.html" class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75 ">회원가입</a>
      </div>`;
  } else if (user.ussocial == "Y") {
    window.location.href = "./pages/mypage/socialpage.html";
  } else if (user.ussocial == "N") {
    // 2. onclick="handleLogout(event)"로 변경 (event 인자 전달)
    mypageView.innerHTML = `
      <div class="container-fluid d-flex p-0 space-between">
        <a href="./pages/mypage/my-review.html" class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75 ">리뷰보기</a>
        <button onclick="handleLogout(event)" class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75">로그아웃</button>
        <a href="./pages/login/changePassword.html" class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75 ">비번 재설정</a>
        <a onclick="deleteUser(event)" class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75 ">회원 탈퇴</a>
      </div>`;
  }
});
