/**
 * 마이페이지 리뷰 초기화 함수
 * @param {number} userId - 사용자 ID (옵션, 없으면 로컬 스토리지에서 가져옴)
 */
async function initMyReviewPage(userId = null) {
  try {
    // userId가 제공되지 않으면 로컬 스토리지에서 가져오기
    let currentUserId = userId;
    let userName = "사용자";

    if (!currentUserId) {
      const userInfo = getLoginInfo();
      if (!userInfo) {
        await showErrorModal("로그인이 필요합니다.");
        return;
      }
      currentUserId = userInfo.userId;
      userName = userInfo.uname || userInfo.unickname || "사용자";
    } else {
      // userId가 제공된 경우에도 로컬 스토리지에서 이름 가져오기
      const userInfo = getLoginInfo();
      if (userInfo && userInfo.userId === currentUserId) {
        userName = userInfo.uname || userInfo.unickname || "사용자";
      }
    }

    // 사용자 이름 설정
    const userNameElement = document.getElementById("userName");
    if (userNameElement) {
      userNameElement.textContent = userName;
    }

    // 사용자 리뷰 목록 가져오기
    const reviews = await fetchReviewsByUserId(currentUserId);
    renderMyReviews(reviews, "reviewList", currentUserId);
  } catch (error) {
    console.error("마이페이지 리뷰 초기화 실패:", error);
    await showErrorModal("리뷰를 불러오는데 실패했습니다.");
  }
}

// my-review.html 페이지 초기화 (DOMContentLoaded 이벤트)
if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", async () => {
    // my-review.html인 경우에만 실행
    if (document.getElementById("myReviewPage")) {
      // 로컬 스토리지에서 로그인 정보 가져오기
      const userInfo = getLoginInfo();

      if (!userInfo) {
        await showErrorModal("로그인이 필요합니다.");
        // 로그인 페이지로 리다이렉트 (경로는 실제 환경에 맞게 수정)
        // window.location.href = '/login.html';
        return;
      }

      // 사용자 이름 설정
      const userNameElement = document.getElementById("userName");
      if (userNameElement) {
        // localStorage의 user 키에서 사용자 이름 찾기
        const userData = localStorage.getItem("user");
        let displayName = "사용자";

        if (userData) {
          try {
            const user = JSON.parse(userData);
            displayName = user.uname || user.unickname || user.uemail || "사용자";
            console.log("👤 사용자 정보:", user);
            console.log("✅ 표시 이름:", displayName);
          } catch (e) {
            console.error("user 데이터 파싱 실패:", e);
          }
        }

        userNameElement.textContent = displayName;
      }

      try {
        // 사용자 리뷰 목록 가져오기
        const reviews = await fetchReviewsByUserId(userInfo.userId);
        renderMyReviews(reviews, "reviewList", userInfo.userId);
      } catch (error) {
        console.error("리뷰 목록 불러오기 실패:", error);
        await showErrorModal("리뷰를 불러오는데 실패했습니다.");
      }
    }
  });
}
