
const logoutUser = () => {
  localStorage.removeItem("user");
}

document.querySelector("#mypage").addEventListener("click", e => {
  e.preventDefault();

  const mypageView = document.querySelector("#beforeLoginContainer");
  const user = JSON.parse(localStorage.getItem("user"));

  if (user == null) {
    mypageView.innerHTML = `<div class="container-fluid d-flex p-0 space-between">
                              <a href="./pages/login/login.html" class="btn btn-primary btn-lg rounded-4 p-3 my-5 w-75 me-3">로그인</a>
                              <a href="./pages/signup/signup.html" class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75 ">회원가입</a>
                            </div>`;
  } else if (user != null && user.ussocial == "Y") {
    window.location.href = "./pages/mypage/socialpage.html";
  } else if (user != null && user.ussocial == "N") {
    mypageView.innerHTML = `<div class="container-fluid d-flex p-0 space-between">
                                <a href="./pages/ex/my-review.html" class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75 ">리뷰보기</a>
                                <button onClick="formLogout()"  class="btn btn-secondary btn-lg rounded-4 p-3 my-5 w-75">로그아웃</button>
                            </div>`;
  }

});

const formLogout = () => {
  localStorage.removeItem("user");
};

// 전역 등록 (인라인 onClick을 유지하고 싶다면 필수!)
window.testCall = formLogout;
