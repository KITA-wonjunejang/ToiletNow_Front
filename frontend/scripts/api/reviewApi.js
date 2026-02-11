// Review API Base URL
const API_BASE_URL = "http://localhost:8081/api";

/**
 * 로컬 스토리지에서 로그인 정보 가져오기
 */
function getLoginInfo() {
  try {
    const userInfo = localStorage.getItem("user");
    return userInfo ? JSON.parse(userInfo) : null;
  } catch (error) {
    console.error("로그인 정보 불러오기 실패:", error);
    return null;
  }
}

/**
 * 사용자 ID로 리뷰 가져오기
 * GET /api/review/user/{userId}
 */
async function fetchReviewsByUserId(userId) {
  try {
    const response = await fetch(`${API_BASE_URL}/review/user/${userId}`);
    if (!response.ok) throw new Error("API 요청 실패");

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error("사용자 리뷰 불러오기 실패:", error);
    throw error;
  }
}

/**
 * 화장실 ID로 리뷰 가져오기
 * GET /api/review/toilet/{tid}
 */
async function fetchReviewsByToiletId(toiletId) {
  try {
    const response = await fetch(`${API_BASE_URL}/review/toilet/${toiletId}`);
    if (!response.ok) throw new Error("API 요청 실패");

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error("화장실 리뷰 불러오기 실패:", error);
    throw error;
  }
}

/**
 * 리뷰 작성
 * POST /api/review
 */
async function createReview(reviewData) {
  try {
    const response = await fetch(`${API_BASE_URL}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewData),
    });

    if (!response.ok) throw new Error("API 요청 실패");

    return await response.json();
  } catch (error) {
    console.error("리뷰 작성 실패:", error);
    throw error;
  }
}

/**
 * 리뷰 수정
 * PUT /api/review/{rid}
 */
async function updateReview(reviewId, reviewData) {
  try {
    const response = await fetch(`${API_BASE_URL}/review/${reviewId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewData),
    });

    if (!response.ok) throw new Error("API 요청 실패");

    return await response.json();
  } catch (error) {
    console.error("리뷰 수정 실패:", error);
    throw error;
  }
}

/**
 * 리뷰 삭제
 * DELETE /api/review/{rid}?userId={userId}
 */
async function deleteReview(reviewId, userId) {
  try {
    const response = await fetch(`${API_BASE_URL}/review/${reviewId}?userId=${userId}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error("API 요청 실패");

    return await response.json();
  } catch (error) {
    console.error("리뷰 삭제 실패:", error);
    throw error;
  }
}
