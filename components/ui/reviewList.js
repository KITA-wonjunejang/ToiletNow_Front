// ============================================
// 🎯 완전 통합 리뷰 시스템 (MyReview + ToiletReview + Form + Modal)
// ============================================

// ============================================
// 🎨 공통 UI 함수들
// ============================================

// ✅ 별점 생성 함수 (표시용 - 공통)
function generateStars(rating) {
  let starsHtml = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      starsHtml += '<i class="bi bi-star-fill"></i>';
    } else {
      starsHtml += '<i class="bi bi-star"></i>';
    }
  }
  return starsHtml;
}

// ✅ 별점 선택 UI 생성 (폼용)
function createStarRating(selectedRating = 5) {
  let starsHtml = "";
  for (let i = 1; i <= 5; i++) {
    starsHtml += `
      <button type="button" class="star-btn" data-rating="${i}">
        <i class="bi bi-star${i <= selectedRating ? "-fill" : ""}"></i>
      </button>
    `;
  }
  return starsHtml;
}

// ✅ 빈 리뷰 카드 (공통)
function createEmptyReviewCard(pageType = "general") {
  const message = pageType === "myReview" ? "작성하신 후기가 없습니다" : "작성된 후기가 없습니다";
  return `
    <div class="review-card empty-review">
      <div class="empty-review-content">
        <i class="bi bi-chat-dots"></i>
        <p>${message}</p>
      </div>
    </div>
  `;
}

// ✅ 특정 리뷰로 스크롤 (ToiletReview 전용)
function scrollToReview() {
  const hash = window.location.hash;
  if (hash) {
    const targetId = hash.substring(1);
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      setTimeout(() => {
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        targetElement.classList.add("highlight");
        setTimeout(() => {
          targetElement.classList.remove("highlight");
        }, 2000);
      }, 300);
    }
  }
}

// ✅ 리뷰 최신순 정렬 (수정일 기준)
function sortReviewsByLatest(reviews) {
  return [...reviews].sort((a, b) => {
    const dateA = new Date(a.rupdatedat || a.rcreatedat);
    const dateB = new Date(b.rupdatedat || b.rcreatedat);

    // 날짜가 다르면 날짜 기준 최신순
    if (dateB - dateA !== 0) {
      return dateB - dateA;
    }

    // 날짜가 같으면 rid 내림차순
    return b.rid - a.rid;
  });
}

// ============================================
// 📝 리뷰 폼 관련 함수들
// ============================================

// ✅ 리뷰 작성/수정 폼 생성
function createReviewForm(mode = "create", reviewData = null) {
  const isEdit = mode === "edit";
  const rating = reviewData?.rating || 5;
  const content = reviewData?.content || "";
  const buttonText = isEdit ? "리뷰 수정" : "리뷰 등록";

  return `
    <div class="review-form-wrapper">
      <div class="review-form-card">
        <div class="star-rating-selector">
          ${createStarRating(rating)}
          <span class="rating-label">별점</span>
        </div>
        
        <div class="review-textarea-wrapper">
          <textarea 
            id="reviewTextarea" 
            class="review-textarea" 
            placeholder="화장실 이용 경험을 공유해주세요!"
            maxlength="500"
          >${content}</textarea>
        </div>
        
        <button class="review-submit-btn" type="button">
          ${buttonText}
        </button>
      </div>
    </div>
  `;
}

// ✅ 별점 선택 이벤트 초기화
function initStarRating(initialRating = 5) {
  let selectedRating = initialRating;

  document.querySelectorAll(".star-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      selectedRating = parseInt(this.dataset.rating);

      // 모든 별 업데이트
      document.querySelectorAll(".star-btn").forEach((star, index) => {
        const icon = star.querySelector("i");
        if (index < selectedRating) {
          icon.className = "bi bi-star-fill";
        } else {
          icon.className = "bi bi-star";
        }
      });
    });
  });

  return () => selectedRating;
}

// ============================================
// 🎨 MyReview 전용 함수들
// ============================================

function renderMyReviews(apiReviews, containerId = "reviewList", currentUserId = null) {
  console.log("🎨 renderMyReviews 호출됨:", {
    count: apiReviews?.length || 0,
    containerId,
    currentUserId,
  });

  const reviewList = document.getElementById(containerId);
  if (!reviewList) {
    console.error(`${containerId} 요소를 찾을 수 없습니다.`);
    return;
  }

  if (!apiReviews || apiReviews.length === 0) {
    reviewList.innerHTML = createEmptyReviewCard("myReview");
    return;
  }

  const sortedReviews = sortReviewsByLatest(apiReviews);

  const reviewsForDisplay = sortedReviews.map((review) => ({
    id: review.rid,
    rating: review.rstar,
    updatedat: review.rupdatedat || "방금 전",
    content: review.rreview || "",
    userId: review.userId,
    toiletId: review.tid,
  }));

  reviewList.innerHTML = reviewsForDisplay
    .map((review) => createMyReviewCard(review, currentUserId))
    .join("");

  // 클릭 이벤트 추가
  addReviewCardClickEvents();

  console.log("✅ MyReview 렌더링 완료:", reviewsForDisplay.length, "개");
}

// ============================================
// 👤 사용자 이름 표시 (my-review 페이지용)
// ============================================
function displayUserName() {
  const userNameElement = document.getElementById("userName");
  if (!userNameElement) return;

  // localStorage에서 loginInfo 가져오기
  const loginInfo = localStorage.getItem("loginInfo");
  let displayName = "사용자";

  if (loginInfo) {
    try {
      const userData = JSON.parse(loginInfo);
      displayName = userData.userName || userData.uname || userData.unickname || "사용자";
      console.log("👤 사용자 정보 (localStorage):", userData);
    } catch (e) {
      console.error("사용자 정보 파싱 실패:", e);
    }
  }

  userNameElement.textContent = displayName;
  console.log("✅ 사용자 이름 설정:", displayName);
}

function createMyReviewCard(review, currentUserId = null) {
  const isMyReview = currentUserId && review.userId === currentUserId;
  const myReviewClass = isMyReview ? "my-review" : "";
  const cardId = `review-${review.id}`;

  const cardContent = `
    <div class="review-card ${myReviewClass}" id="${cardId}" data-review-id="${review.id}" data-toilet-id="${review.toiletId}">
      <div class="review-header">
        <div class="user-avatar">
          <i class="bi bi-person"></i>
        </div>
        <div class="user-info">
          <div class="user-name-row">
            <span class="review-time">• ${review.updatedat}</span>
          </div>
          <div class="star-rating">
            ${generateStars(review.rating)}
          </div>
        </div>
      </div>
      <div class="review-content">${review.content}</div>
      ${isMyReview ? '<div class="my-review-badge">내 리뷰</div>' : ""}
    </div>
  `;

  return `<div class="review-card-link" style="cursor: pointer;">${cardContent}</div>`;
}

function addReviewCardClickEvents() {
  document.querySelectorAll(".review-card-link").forEach((link) => {
    link.addEventListener("click", async function (e) {
      e.preventDefault();
      const reviewCard = this.querySelector(".review-card");
      const toiletId = reviewCard.dataset.toiletId;
      const reviewId = reviewCard.dataset.reviewId;

      console.log("🔄 클릭한 리뷰:", { toiletId, reviewId });

      // sessionStorage에 저장
      sessionStorage.setItem(
        "pendingToilet",
        JSON.stringify({
          toiletId: toiletId,
          reviewId: reviewId,
          tlat: tlat,
          tlon: tlon,
        }),
      );

      console.log("✅ sessionStorage에 저장 완료");

      // index.html로 이동
      window.location.href = `../../index.html`;
    });
  });
}

// ============================================
// 🚽 ToiletReview 전용 함수들
// ============================================

function renderToiletReviews(apiReviews, containerId, currentUserId, showActions = false) {
  console.log("🎨 renderToiletReviews 호출됨:", {
    count: apiReviews?.length || 0,
    containerId,
    currentUserId,
    showActions,
  });

  const toiletReviewList = document.getElementById(containerId);
  if (!toiletReviewList) {
    console.error("❌", containerId, "컨테이너 없음");
    return;
  }

  if (!apiReviews || apiReviews.length === 0) {
    toiletReviewList.innerHTML = createEmptyReviewCard();
    return;
  }

  const sortedReviews = sortReviewsByLatest(apiReviews);

  const reviewsForDisplay = sortedReviews.map((review) => ({
    id: review.rid,
    rating: review.rstar,
    updatedat: review.rupdatedat || "방금 전",
    content: review.rreview || "",
    userId: review.userId,
    toiletId: review.tid,
  }));

  toiletReviewList.innerHTML = reviewsForDisplay
    .map((review) => createToiletReviewCard(review, currentUserId, showActions))
    .join("");

  console.log("✅ ToiletReview 렌더링 완료:", reviewsForDisplay.length, "개");
}

function createToiletReviewCard(review, currentUserId = null, showActions = false) {
  const isOwner = currentUserId && review.userId == currentUserId;

  return `
    <div class="review-card ${isOwner ? "my-review" : ""}" id="review-${review.id}" data-review-id="${review.id}">
      <div class="review-header">
        <div class="user-avatar">
          <i class="bi bi-person"></i>
        </div>
        <div class="user-info">
          <div class="user-name-row">
            <span class="review-time">• ${review.updatedat}</span>
          </div>
          <div class="star-rating">
            ${generateStars(review.rating)}
          </div>
        </div>
        ${
          showActions && isOwner
            ? `
          <div class="review-emoji-actions">
            <button class="review-emoji-btn edit-emoji-btn" onclick="handleEditReview(${review.id}, ${review.toiletId}, ${currentUserId})" title="수정">
              ✏️
            </button>
            <button class="review-emoji-btn delete-emoji-btn" onclick="handleDeleteReview(${review.id}, ${review.toiletId}, ${currentUserId})" title="삭제">
              🗑️
            </button>
          </div>
        `
            : ""
        }
      </div>
      <div class="review-content">${review.content}</div>
      ${isOwner ? '<div class="my-review-badge">내 리뷰</div>' : ""}
    </div>
  `;
}

// ============================================
// 🪟 Bootstrap 모달 시스템
// ============================================

function showModal(type) {
  return new Promise((resolve) => {
    const modalConfigs = {
      create: { id: "createReviewModal", confirmId: "createReviewConfirm" },
      submit: { id: "submitReviewModal", confirmId: "submitReviewConfirm" },
      delete: { id: "deleteReviewModal", confirmId: "deleteReviewConfirm" },
      success_create: { id: "successCreateModal" },
      success_submit: { id: "successSubmitModal" },
      success_delete: { id: "successDeleteModal" },
    };

    const config = modalConfigs[type];
    const modalElement = document.getElementById(config.id);

    if (!modalElement) {
      console.error(`모달을 찾을 수 없습니다: ${config.id}`);
      resolve(false);
      return;
    }

    const modal = new bootstrap.Modal(modalElement);

    // "네" 버튼 클릭 처리
    if (config.confirmId) {
      const confirmBtn = document.getElementById(config.confirmId);
      const handleConfirm = () => {
        modal.hide();
        resolve(true);
      };

      // 기존 이벤트 리스너 제거 후 새로 등록
      const newConfirmBtn = confirmBtn.cloneNode(true);
      confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
      newConfirmBtn.addEventListener("click", handleConfirm);
    }

    // 모달이 닫힐 때 처리
    modalElement.addEventListener(
      "hidden.bs.modal",
      function handler() {
        modalElement.removeEventListener("hidden.bs.modal", handler);
        if (type.startsWith("success")) {
          resolve(true);
        }
      },
      { once: true },
    );

    // "아니요" 버튼 처리
    const cancelBtn = modalElement.querySelector(".no_btn");
    if (cancelBtn) {
      const handleCancel = () => {
        resolve(false);
      };
      const newCancelBtn = cancelBtn.cloneNode(true);
      cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
      newCancelBtn.addEventListener("click", handleCancel);
    }

    // 모달 표시
    modal.show();
  });
}

// 에러 모달 표시 함수
function showErrorModal(message) {
  return new Promise((resolve) => {
    const modalElement = document.getElementById("errorModal");

    if (!modalElement) {
      console.error("에러 모달을 찾을 수 없습니다");
      alert(message); // fallback
      resolve();
      return;
    }

    // 메시지 설정
    const messageElement = document.getElementById("errorModalMessage");
    if (messageElement) {
      messageElement.textContent = message;
    }

    const modal = new bootstrap.Modal(modalElement);

    // 모달이 닫힐 때 처리
    modalElement.addEventListener(
      "hidden.bs.modal",
      function handler() {
        modalElement.removeEventListener("hidden.bs.modal", handler);
        resolve();
      },
      { once: true },
    );

    // 모달 표시
    modal.show();
  });
}
