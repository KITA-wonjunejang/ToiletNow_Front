// 화장실 리뷰 페이지 초기화
async function initToiletReviewPage(toiletId, currentUserId = null) {
  try {
    const tid = Number(toiletId) || 1;
    console.log("🔍 toiletId 변환:", toiletId, "→", tid);

    const container = document.getElementById("reviewContainer");
    if (!container) {
      console.error("❌ reviewContainer 없음");
      return;
    }

    // 1️⃣ 폼 + 리스트 컨테이너를 같이 만든다 (핵심)
    container.innerHTML = `
      ${createReviewForm("create")}
      <div id="toiletReviewList" class="review-list"></div>
    `;

    // 2️⃣ 이벤트 바인딩
    const getRating = initStarRating(5);
    document.querySelector(".review-submit-btn").addEventListener("click", async () => {
      await handleSubmitReview(toiletId, currentUserId, getRating);
    });

    // 3️⃣ API 호출 후 화장실 리뷰 전용 렌더링
    const reviews = await fetchReviewsByToiletId(tid);
    renderToiletReviews(reviews || [], "toiletReviewList", currentUserId, true);
  } catch (error) {
    console.error("🚨 실패:", error);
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
      // API 호출 - 백엔드 필드명에 맞춤
      await createReview({
        tid: toiletId,
        userId: currentUserId,
        rstar: rating,
        rreview: content || "",
      });

      // 성공 모달
      await showModal("success_create");

      // 페이지 새로고침
      initToiletReviewPage(toiletId, currentUserId);
    }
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
    const review = reviews.find((r) => r.rid == reviewId);

    if (!review) {
      alert("리뷰를 찾을 수 없습니다.");
      return;
    }

    // 원본 데이터 저장 - API 필드명
    const originalRating = review.rstar;
    const originalContent = review.rreview;

    // 리뷰 폼으로 교체 (프론트 형식으로 변환)
    const container = document.getElementById("reviewContainer");
    if (!container) return;

    const formHtml = createReviewForm("edit", {
      rating: review.rstar,
      content: review.rreview,
    });
    container.innerHTML = formHtml;

    // 별점 선택 이벤트 초기화 (기존 별점으로)
    const getRating = initStarRating(review.rstar);

    // 리뷰 목록 다시 추가
    container.insertAdjacentHTML("beforeend", '<div id="reviewList"></div>');
    renderToiletReviews(reviews, "reviewList", currentUserId, true);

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
        // API 호출 - 백엔드 필드명에 맞춤
        await updateReview(reviewId, {
          rstar: newRating,
          rreview: newContent || "",
        });

        // 성공 모달
        await showModal("success_submit");

        // 리뷰 목록 다시 로드
        initToiletReviewPage(toiletId, currentUserId);
      }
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
      await deleteReview(reviewId, currentUserId);

      // 성공 모달
      await showModal("success_delete");

      // 리뷰 목록 다시 로드
      initToiletReviewPage(toiletId, currentUserId);
    }
  } catch (error) {
    console.error("리뷰 삭제 실패:", error);
    alert("리뷰 삭제에 실패했습니다.");
  }
}

// ✅ SPA 라우터에서 호출할 수 있도록 전역으로 노출
window.initToiletReviewPage = initToiletReviewPage;
window.handleEditReview = handleEditReview;
window.handleDeleteReview = handleDeleteReview;
