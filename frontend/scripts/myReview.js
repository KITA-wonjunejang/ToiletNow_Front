// 사용자 이름 (이 값을 서버에서 받아오거나 다른 방식으로 설정)
const userName = "홍길동";

// 리뷰 데이터
const reviews = [
  {
    id: 1,
    rating: 4,
    createdat: "방금 전",
    content: "깨끗하고 좋은 향기가 나요.",
  },
  {
    id: 2,
    rating: 3,
    createdat: "방금 전",
    content: "좋아요",
  },
  {
    id: 3,
    rating: 4,
    createdat: "방금 전",
    content: "깨끗하고 좋은 향기가 나요.",
  },
  {
    id: 4,
    rating: 3,
    createdat: "방금 전",
    content: "좋아요",
  },
  {
    id: 5,
    rating: 4,
    createdat: "방금 전",
    content: "깨끗하고 좋은 향기가 나요.",
  },
  {
    id: 6,
    rating: 3,
    createdat: "방금 전",
    content: "좋아요",
  },
];

const apiReviews = [];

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

// 리뷰 테이블 행 생성 함수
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

// 리뷰 목록 렌더링
function renderReviews() {
  const reviewList = document.getElementById("reviewList");
  if (reviewList) {
    reviewList.innerHTML = reviews.map((review) => createReviewCard(review)).join("");
  } else {
    console.error("reviewList 요소를 찾을 수 없습니다.");
  }
}

// 사용자 이름 설정 (요소가 있으면 설정)
function setUserName() {
  const userNameElement = document.getElementById("userName");
  if (userNameElement) {
    userNameElement.textContent = userName;
  }
}

// 페이지 로드 시 리뷰 렌더링 및 사용자 이름 설정
document.addEventListener("DOMContentLoaded", () => {
  setUserName();
  renderReviews();
});
