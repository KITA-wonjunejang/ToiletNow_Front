// 화장실 리뷰 페이지 초기화
// 화장실 리뷰 페이지 초기화
async function initToiletReviewPage(toiletId, currentUserId = null) {
  try {
    const tid = Number(toiletId) || 1;
    console.log("🔍 toiletId 변환:", toiletId, "→", tid);

    let userId = currentUserId;
    if (!userId) {
      const userInfo = getLoginInfo();
      userId = userInfo ? userInfo.userId : null;
    }

    const container = document.getElementById("reviewContainer");
    if (!container) {
      console.error("❌ reviewContainer 없음");
      return;
    }

    container.innerHTML = `
      ${createReviewForm("create")}
      <div id="toiletReviewList" class="review-list"></div>
    `;

    const getRating = initStarRating(5);
    document.querySelector(".review-submit-btn").addEventListener("click", async () => {
      await handleSubmitReview(toiletId, userId, getRating);
    });

    const reviews = await fetchReviewsByToiletId(tid);
    renderToiletReviews(reviews || [], "toiletReviewList", userId, true);

    // ⭐ 내 리뷰 자동 하이라이트 (기존 scrollToReview 함수 활용)
    if (userId) {
      setTimeout(() => {
        const myReviewElement = document.querySelector(".review-card.my-review");
        if (myReviewElement) {
          myReviewElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          myReviewElement.classList.add("highlight");
          setTimeout(() => {
            myReviewElement.classList.remove("highlight");
          }, 2000);
        }
      }, 300);
    }
  } catch (error) {
    console.error("🚨 실패:", error);
  }
}

// detail-slide.html 페이지 초기화 (DOMContentLoaded 이벤트)
if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", async () => {
    // detail-slide.html인 경우에만 실행
    if (document.getElementById("reviewContainer")) {
      // URL에서 화장실 ID 가져오기
      const urlParams = new URLSearchParams(window.location.search);
      const TOILET_ID = parseInt(urlParams.get("toiletId")) || 192;

      // 로컬 스토리지에서 로그인 정보 가져오기
      const userInfo = getLoginInfo();
      const currentUserId = userInfo ? userInfo.userId : null;

      if (typeof initToiletReviewPage === "function") {
        await initToiletReviewPage(TOILET_ID, currentUserId);
      }

      // URL 해시가 있으면 해당 리뷰로 스크롤
      if (window.location.hash && typeof scrollToReview === "function") {
        setTimeout(() => {
          scrollToReview();
        }, 500);
      }
    }
  });
}

// 리뷰 제출 처리 (등록 모달 추가)
async function handleSubmitReview(toiletId, currentUserId, getRating) {
  try {
    // 로그인 체크
    const userInfo = getLoginInfo();
    if (!userInfo) {
      await showErrorModal("리뷰를 남기시려면 로그인해주세요.");
      return;
    }

    const userId = currentUserId || userInfo.userId;
    const rating = getRating();
    const content = document.getElementById("reviewTextarea").value.trim();

    // 별점만 필수, 내용은 선택
    if (rating === 0) {
      await showErrorModal("별점을 선택해주세요.");
      return;
    }

    // 등록 확인 모달
    const confirmed = await showModal("create");

    if (confirmed) {
      // API 호출 - 백엔드 필드명에 맞춤
      await createReview({
        tid: toiletId,
        userId: userId,
        rstar: rating,
        rreview: content || "",
      });

      // 성공 모달
      await showModal("success_create");

      // 페이지 새로고침
      initToiletReviewPage(toiletId, userId);
    }
  } catch (error) {
    console.error("리뷰 등록 실패:", error);
    // 백엔드에서 반환한 message를 그대로 사용
    await showErrorModal(error.message);
  }
}

// 리뷰 수정 처리
async function handleEditReview(reviewId, toiletId, currentUserId) {
  try {
    // 로그인 체크
    const userInfo = getLoginInfo();
    if (!userInfo) {
      await showErrorModal("리뷰를 수정하시려면 로그인해주세요.");
      return;
    }

    const userId = currentUserId || userInfo.userId;

    // 기존 리뷰 데이터 가져오기
    const reviews = await fetchReviewsByToiletId(toiletId);
    const review = reviews.find((r) => r.rid == reviewId);

    if (!review) {
      await showErrorModal("리뷰를 찾을 수 없습니다.");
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
    container.insertAdjacentHTML(
      "beforeend",
      '<div id="toiletReviewList" class="review-list"></div>',
    );
    renderToiletReviews(reviews, "toiletReviewList", userId, true);

    // reviewContainer로 스크롤 및 포커스 이동
    setTimeout(() => {
      container.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      // textarea에 포커스
      const textarea = document.getElementById("reviewTextarea");
      if (textarea) {
        setTimeout(() => {
          textarea.focus();
        }, 300);
      }
    }, 100);

    // 제출 버튼 이벤트
    document.querySelector(".review-submit-btn").addEventListener("click", async () => {
      const newRating = getRating();
      const newContent = document.getElementById("reviewTextarea").value.trim();

      // 변경사항 확인
      if (newRating === originalRating && newContent === originalContent) {
        await showErrorModal("변경된 내용이 없습니다.");
        return;
      }

      // 수정 확인 모달
      const confirmed = await showModal("submit");

      if (confirmed) {
        try {
          // API 호출 - 백엔드 필드명에 맞춤
          await updateReview(reviewId, {
            rstar: newRating,
            rreview: newContent || "",
          });

          // 성공 모달
          await showModal("success_submit");

          // 리뷰 목록 다시 로드
          initToiletReviewPage(toiletId, userId);
        } catch (error) {
          console.error("리뷰 수정 실패:", error);
          // 백엔드에서 반환한 message를 그대로 사용
          await showErrorModal(error.message);
        }
      }
    });
  } catch (error) {
    console.error("리뷰 수정 실패:", error);
    // 백엔드에서 반환한 message를 그대로 사용
    await showErrorModal(error.message);
  }
}

// 리뷰 삭제 처리
async function handleDeleteReview(reviewId, toiletId, currentUserId) {
  try {
    // 로그인 체크
    const userInfo = getLoginInfo();
    if (!userInfo) {
      await showErrorModal("리뷰를 삭제하시려면 로그인해주세요.");
      return;
    }

    const userId = currentUserId || userInfo.userId;

    // 삭제 확인 모달
    const confirmed = await showModal("delete");

    if (confirmed) {
      try {
        // API 호출
        await deleteReview(reviewId, userId);

        // 성공 모달
        await showModal("success_delete");

        // 리뷰 목록 다시 로드
        initToiletReviewPage(toiletId, userId);
      } catch (error) {
        console.error("리뷰 삭제 실패:", error);
        // 백엔드에서 반환한 message를 그대로 사용
        await showErrorModal(error.message);
      }
    }
  } catch (error) {
    console.error("리뷰 삭제 실패:", error);
    // 백엔드에서 반환한 message를 그대로 사용
    await showErrorModal(error.message);
  }
}
