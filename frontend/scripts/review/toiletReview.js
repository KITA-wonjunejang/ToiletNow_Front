// 화장실 리뷰 페이지 초기화
async function initToiletReviewPage(toiletId) {
  try {
    // 화장실 리뷰 가져오기
    const reviews = await fetchReviewsByToiletId(toiletId);
    renderReviews(reviews, "reviewList");
  } catch (error) {
    console.error("화장실 리뷰 초기화 실패:", error);
    // TODO: 에러 UI 표시
    alert("리뷰를 불러오는데 실패했습니다.");
  }
}

// 페이지 로드 시 실행
document.addEventListener("DOMContentLoaded", () => {
  // URL에서 화장실 ID 가져오기 (예: ?toiletId=456)
  const urlParams = new URLSearchParams(window.location.search);
  const toiletId = urlParams.get("toiletId") || "1"; // 기본값 1

  initToiletReviewPage(toiletId);
});
