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
function createReviewCard(review) {
  return `
    <div class="review-card">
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
    </div>
  `;
}

// 리뷰 렌더링 함수
function renderReviews(reviews, containerId = "reviewList") {
  const reviewList = document.getElementById(containerId);
  if (!reviewList) {
    console.error(`${containerId} 요소를 찾을 수 없습니다.`);
    return;
  }

  reviewList.innerHTML = reviews.map((review) => createReviewCard(review)).join("");
}
