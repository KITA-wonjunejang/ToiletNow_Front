// 화장실 리뷰 페이지 초기화
async function initToiletReviewPage(toiletId, currentUserId = null) {
  try {
    const container = document.getElementById("reviewContainer");

    if (!container) {
      console.error("reviewContainer 요소를 찾을 수 없습니다.");
      return;
    }

    // 리뷰 작성 폼 추가
    container.innerHTML = createReviewForm("create");

    // 별점 선택 이벤트 초기화 (기본값 5)
    const getRating = initStarRating(5);

    // 제출 버튼 이벤트
    document.querySelector(".review-submit-btn").addEventListener("click", async () => {
      await handleSubmitReview(toiletId, currentUserId, getRating);
    });

    // 리뷰 목록 컨테이너 추가
    container.insertAdjacentHTML("beforeend", '<div id="reviewList"></div>');

    // 화장실 리뷰 가져오기
    const reviews = await fetchReviewsByToiletId(toiletId);

    // 현재 로그인한 사용자 ID를 전달하여 본인 리뷰 표시
    // showActions = true: 수정/삭제 버튼 표시
    renderReviews(reviews, "reviewList", currentUserId, false, true);

    // 해시가 있으면 해당 리뷰로 스크롤
    scrollToReview();
  } catch (error) {
    console.error("화장실 리뷰 초기화 실패:", error);
    alert("리뷰를 불러오는데 실패했습니다.");
  }
}

// 리뷰 제출 처리 (등록 모달 추가)
async function handleSubmitReview(toiletId, currentUserId, getRating) {
  try {
    const rating = getRating();
    const content = document.getElementById("reviewTextarea").value.trim();

    // 별점만 필수, 내용은 선택
    if (rating === 0) {
      alert("별점을 선택해주세요.");
      return;
    }

    // 등록 확인 모달
    const confirmed = await showModal("create");

    if (confirmed) {
      // API 호출
      await createReview({
        toiletId,
        userId: currentUserId,
        rating,
        content: content || "",
      });

      // 성공 모달
      await showModal("success_create");

      // 페이지 새로고침
      initToiletReviewPage(toiletId, currentUserId);
    }
    // confirmed가 false면 아무 동작 안 함 (이전 화면 유지)
  } catch (error) {
    console.error("리뷰 등록 실패:", error);
    alert("리뷰 등록에 실패했습니다.");
  }
}

// 리뷰 수정 처리
async function handleEditReview(reviewId, toiletId, currentUserId) {
  try {
    // 기존 리뷰 데이터 가져오기
    const reviews = await fetchReviewsByToiletId(toiletId);
    const review = reviews.find((r) => r.id == reviewId);

    if (!review) {
      alert("리뷰를 찾을 수 없습니다.");
      return;
    }

    // 원본 데이터 저장
    const originalRating = review.rating;
    const originalContent = review.content;

    // 리뷰 폼으로 교체
    const container = document.getElementById("reviewContainer");
    if (!container) return;

    const formHtml = createReviewForm("edit", review);
    container.innerHTML = formHtml;

    // 별점 선택 이벤트 초기화 (기존 별점으로)
    const getRating = initStarRating(review.rating);

    // 리뷰 목록 다시 추가
    container.insertAdjacentHTML("beforeend", '<div id="reviewList"></div>');
    renderReviews(reviews, "reviewList", currentUserId, false, true);

    // 폼 영역으로 스크롤 이동
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 100);

    // 제출 버튼 이벤트
    document.querySelector(".review-submit-btn").addEventListener("click", async () => {
      const newRating = getRating();
      const newContent = document.getElementById("reviewTextarea").value.trim();

      // 변경사항 확인
      if (newRating === originalRating && newContent === originalContent) {
        alert("변경된 내용이 없습니다.");
        return;
      }

      // 수정 확인 모달
      const confirmed = await showModal("submit");

      if (confirmed) {
        // API 호출
        await updateReview(reviewId, { rating: newRating, content: newContent || "" });

        // 성공 모달
        await showModal("success_submit");

        // 리뷰 목록 다시 로드
        initToiletReviewPage(toiletId, currentUserId);
      }
      // confirmed가 false면 아무 동작 안 함 (이전 화면 유지)
    });
  } catch (error) {
    console.error("리뷰 수정 실패:", error);
    alert("리뷰 수정에 실패했습니다.");
  }
}

// 리뷰 삭제 처리
async function handleDeleteReview(reviewId, toiletId, currentUserId) {
  try {
    // 삭제 확인 모달
    const confirmed = await showModal("delete");

    if (confirmed) {
      // API 호출
      await deleteReview(reviewId);

      // 성공 모달
      await showModal("success_delete");

      // 리뷰 목록 다시 로드
      initToiletReviewPage(toiletId, currentUserId);
    }
    // confirmed가 false면 아무 동작 안 함 (이전 화면 유지)
  } catch (error) {
    console.error("리뷰 삭제 실패:", error);
    alert("리뷰 삭제에 실패했습니다.");
  }
}

// 페이지 로드 시 실행
document.addEventListener("DOMContentLoaded", () => {
  // URL에서 화장실 ID 가져오기 (예: ?toiletId=456)
  const urlParams = new URLSearchParams(window.location.search);
  const toiletId = urlParams.get("toiletId") || "1"; // 기본값 1

  // TODO: 실제로는 로그인한 사용자 ID를 세션/쿠키에서 가져와야 함
  const currentUserId = "1"; // 임시로 하드코딩 (실제로는 로그인 정보에서 가져오기)

  initToiletReviewPage(toiletId, currentUserId);

  // 이벤트 위임으로 수정/삭제 버튼 처리
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".review-emoji-btn");
    if (!btn) return;

    e.preventDefault(); // 기본 동작 방지
    e.stopPropagation(); // 이벤트 버블링 방지

    const action = btn.dataset.action;
    const reviewId = btn.dataset.reviewId;

    if (action === "edit") {
      await handleEditReview(reviewId, toiletId, currentUserId);
    } else if (action === "delete") {
      await handleDeleteReview(reviewId, toiletId, currentUserId);
    }
  });
});
