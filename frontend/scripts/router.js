// SPA Router (display 기반)

// 현재 페이지 상태
let currentPage = null;

// 로그인 사용자 정보 (로그인 API 성공 시 세팅)
let authUser = null;
// 예시:
// authUser = { id: 3, name: "홍길동", token: "xxx" };

// 외부에서 로그인 정보 세팅할 수 있게 노출
window.setAuthUser = function (user) {
  authUser = user;
};

// 페이지 전환 함수
window.showPage = function (pageName, params = {}) {
  // 모든 페이지 숨기기
  document.querySelectorAll(".page").forEach((page) => {
    page.style.display = "none";
  });

  // URL 생성
  const urlParams = new URLSearchParams(params);
  const newUrl =
    `${window.location.pathname}?page=${pageName}` +
    (urlParams.toString() ? `&${urlParams.toString()}` : "");

  // history 저장
  window.history.pushState({ page: pageName, params }, "", newUrl);

  currentPage = pageName;

  // 페이지 분기 처리
<<<<<<< HEAD
  // if (pageName === "home") {
  //   document.getElementById("homePage").style.display = "block";
  // } else
  // main page 옮기고 난 뒤에 main page 설정하시고 myreview는 else if 로 바꿔주세요
  if (pageName === "myReview") {
=======
  if (pageName === "home") {
    document.getElementById("homePage").style.display = "block";
  } else if (pageName === "myReview") {
>>>>>>> bcd4f66 (feature: many changes)
    document.getElementById("myReviewPage").style.display = "block";

    if (typeof initMyReviewPage === "function") {
      initMyReviewPage(params.userId);
    }
  } else if (pageName === "toiletReview") {
    // 여기 페이지 차후 화장실 세부페이지랑 병합하시면 이름, 형식 바꿔주세요!!
    document.getElementById("toiletReviewPage").style.display = "block";

    if (typeof initToiletReviewPage === "function") {
      initToiletReviewPage(params.toiletId, authUser ? authUser.id : null);
    }
  }
};

// 뒤로가기 / 앞으로가기 처리
window.addEventListener("popstate", (event) => {
  if (!event.state || !event.state.page) {
    showPage("home", {});
    return;
  }

  const { page, params } = event.state;

  // 모든 페이지 숨기기
  document.querySelectorAll(".page").forEach((p) => {
    p.style.display = "none";
  });

  currentPage = page;

  if (page === "home") {
    document.getElementById("homePage").style.display = "block";
  } else if (page === "myReview") {
    // http://127.0.0.1:5500/frontend/?page=myReview&userId=1
    // userId=임시 아이디로, 차후 로그인 막는 로직 생기면 작동 안합니다
    document.getElementById("myReviewPage").style.display = "block";

    if (typeof initMyReviewPage === "function") {
      initMyReviewPage(params.userId);
    }
  } else if (page === "toiletReview") {
    // http://127.0.0.1:5500/frontend/?page=toiletReview&toiletId=1
    document.getElementById("toiletReviewPage").style.display = "block";

    if (typeof initToiletReviewPage === "function") {
      initToiletReviewPage(params.toiletId, authUser ? authUser.id : null);
    }
  }
});

// 최초 로드 시 URL 기반 복원
document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const page = urlParams.get("page") || "home";

  const params = {};
  for (const [key, value] of urlParams.entries()) {
    if (key !== "page") {
      params[key] = value;
    }
  }

  showPage(page, params);
});
