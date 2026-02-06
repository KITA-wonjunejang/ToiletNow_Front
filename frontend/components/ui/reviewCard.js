// @ts-nocheck

// 별점 생성 함수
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

// 리뷰 카드 생성 함수
function createReviewCard(review, currentUserId = null, isLinkable = true, showActions = false) {
  // 본인 작성 리뷰인지 확인
  const isMyReview = currentUserId && review.userId === currentUserId;
  const myReviewClass = isMyReview ? "my-review" : "";

  // 각 리뷰 카드에 고유 ID 부여
  const cardId = `review-${review.id}`;

  // 리뷰 상세 페이지 링크 생성 (앵커 포함)
  const reviewDetailUrl = `../../pages/toilet/toilet-review.html?toiletId=${review.toiletId}#${cardId}`;

  // 수정/삭제 이모지 버튼 (toilet-review 페이지에서 본인 리뷰에만 표시)
  const actionButtons =
    showActions && isMyReview
      ? `
    <div class="review-emoji-actions">
      <button class="review-emoji-btn edit-emoji-btn" data-review-id="${review.id}" data-action="edit" title="수정">
        ✏️
      </button>
      <button class="review-emoji-btn delete-emoji-btn" data-review-id="${review.id}" data-action="delete" title="삭제">
        🗑️
      </button>
    </div>
  `
      : "";

  // 링크 가능 여부에 따라 래퍼 결정
  const cardContent = `
    <div class="review-card ${myReviewClass}" id="${cardId}">
      <div class="review-header">
        <div class="user-avatar">
          <i class="bi bi-person"></i>
        </div>
        <div class="user-info">
          <div class="user-name-row">
            <span class="review-time">• ${review.createdat}</span>
          </div>
          <div class="star-rating">
            ${generateStars(review.rating)}
          </div>
        </div>
      </div>
      <div class="review-content">${review.content}</div>
      ${actionButtons}
      ${isMyReview ? '<div class="my-review-badge">내 리뷰</div>' : ""}
    </div>
  `;

  // myReview 페이지에서만 링크 적용
  if (isLinkable) {
    return `<a href="${reviewDetailUrl}" class="review-card-link">${cardContent}</a>`;
  } else {
    // toilet-review 페이지에서는 링크 없이 카드만 표시
    return cardContent;
  }
}

// 빈 상태 카드 생성 함수
function createEmptyReviewCard() {
  return `
    <div class="review-card empty-review">
      <div class="empty-review-content">
        <i class="bi bi-chat-dots"></i>
        <p>작성하신 후기가 없습니다</p>
      </div>
    </div>
  `;
}

// 리뷰 렌더링 함수
function renderReviews(
  reviews,
  containerId = "reviewList",
  currentUserId = null,
  isLinkable = true,
  showActions = false,
) {
  const reviewList = document.getElementById(containerId);
  if (!reviewList) {
    console.error(`${containerId} 요소를 찾을 수 없습니다.`);
    return;
  }

  // 리뷰가 없는 경우
  if (!reviews || reviews.length === 0) {
    reviewList.innerHTML = createEmptyReviewCard();
    return;
  }

  // 리뷰가 있는 경우
  reviewList.innerHTML = reviews
    .map((review) => createReviewCard(review, currentUserId, isLinkable, showActions))
    .join("");
}

// 특정 리뷰로 스크롤하는 함수
function scrollToReview(reviewId) {
  // URL 해시에서 리뷰 ID 가져오기
  const hash = window.location.hash;
  if (hash) {
    const targetId = hash.substring(1); // '#' 제거
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      // 부드럽게 스크롤
      setTimeout(() => {
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        // 강조 효과 (옵션)
        targetElement.classList.add("highlight");
        setTimeout(() => {
          targetElement.classList.remove("highlight");
        }, 2000);
      }, 300); // 렌더링 후 스크롤
    }
  }
}
