// 사용자 이름 설정
function setUserName(name) {
  const userNameElement = document.getElementById("userName");
  if (userNameElement) {
    userNameElement.textContent = name;
  }
}

// 사용자 리뷰 페이지 초기화
async function initMyReviewPage(userId) {
  try {
    // 사용자 정보 가져오기
    const userInfo = await fetchUserInfo(userId);
    setUserName(userInfo.name);

    // 사용자 리뷰 가져오기
    const reviews = await fetchReviewsByUserId(userId);

    // 현재 사용자 ID를 전달하여 본인 리뷰 표시
    // isLinkable = true: 마이페이지에서는 클릭 시 화장실 리뷰 페이지로 이동
    renderReviews(reviews, "reviewList", userId, true);
  } catch (error) {
    console.error("마이페이지 리뷰 초기화 실패:", error);
    alert("리뷰를 불러오는데 실패했습니다.");
  }
}

// 페이지 로드 시 실행
document.addEventListener("DOMContentLoaded", () => {
  // URL에서 사용자 ID 가져오기 (예: ?userId=123)
  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get("userId") || "1"; // 기본값 1

  initMyReviewPage(userId);
});
