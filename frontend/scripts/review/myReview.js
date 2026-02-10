// 사용자 이름 설정
function setUserName(name) {
  const userNameElement = document.getElementById("userName");
  if (userNameElement) {
    userNameElement.textContent = name;
  }
}

// 사용자 리뷰 페이지 초기화
async function initMyReviewPage() {
  try {
    // 세션에서 사용자 정보 가져오기
    const userInfo = await fetchUserInfo();
    const userId = userInfo.userId;

    // 사용자 이름 설정 (uname 또는 unickname 사용)
    setUserName(userInfo.uname || userInfo.unickname || "사용자");

    // 사용자 ID로 리뷰 목록 가져오기
    const reviews = await fetchReviewsByUserId(userId);
    renderMyReviews(reviews, "reviewList", userId);
  } catch (error) {
    console.error("마이페이지 리뷰 초기화 실패:", error);
    alert("리뷰를 불러오는데 실패했습니다. 로그인 상태를 확인해주세요.");
  }
}

// ✅ SPA 라우터에서 호출할 수 있도록 전역으로 노출
window.initMyReviewPage = initMyReviewPage;
