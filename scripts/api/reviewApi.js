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
 * API 에러 처리 헬퍼 함수
 * 백엔드의 message를 추출하여 Error 객체로 반환
 */
async function handleApiError(response) {
  try {
    const errorData = await response.json();
    const errorMessage = errorData.message || "요청 처리 중 오류가 발생했습니다.";
    console.error(`[API ERROR] 상태코드: ${response.status}, 메시지: ${errorMessage}`);

    const error = new Error(errorMessage);
    error.status = response.status;
    return error;
  } catch (e) {
    // JSON 파싱 실패 시
    const error = new Error("서버 응답을 처리할 수 없습니다.");
    error.status = response.status;
    return error;
  }
}

/**
 * 사용자 ID로 리뷰 가져오기
 * GET /api/review/user/{userId}
 */
async function fetchReviewsByUserId(userId) {
  try {
    console.log(`[API] 사용자 리뷰 조회 요청 - userId: ${userId}`);
    const response = await fetch(`${API_BASE_URL}/review/user/${userId}`);

    if (!response.ok) {
      throw await handleApiError(response);
    }

    const result = await response.json();
    console.log(`[API] 사용자 리뷰 조회 성공 - 리뷰 수: ${result.data?.length || 0}`);
    return result.data;
  } catch (error) {
    if (error.name === "TypeError") {
      console.error("[NETWORK ERROR] 네트워크 연결 실패:", error.message);
      throw new Error("네트워크 연결을 확인해주세요.");
    }
    throw error;
  }
}

/**
 * 화장실 ID로 리뷰 가져오기
 * GET /api/review/toilet/{tid}
 */
async function fetchReviewsByToiletId(toiletId) {
  try {
    console.log(`[API] 화장실 리뷰 조회 요청 - toiletId: ${toiletId}`);
    const response = await fetch(`${API_BASE_URL}/review/toilet/${toiletId}`);

    if (!response.ok) {
      throw await handleApiError(response);
    }

    const result = await response.json();
    console.log(`[API] 화장실 리뷰 조회 성공 - 리뷰 수: ${result.data?.length || 0}`);
    return result.data;
  } catch (error) {
    if (error.name === "TypeError") {
      console.error("[NETWORK ERROR] 네트워크 연결 실패:", error.message);
      throw new Error("네트워크 연결을 확인해주세요.");
    }
    throw error;
  }
}

/**
 * 리뷰 작성
 * POST /api/review
 */
async function createReview(reviewData) {
  try {
    console.log(
      `[API] 리뷰 작성 요청 - toiletId: ${reviewData.tid}, userId: ${reviewData.userId}, 별점: ${reviewData.rstar}`,
    );
    const response = await fetch(`${API_BASE_URL}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewData),
    });

    if (!response.ok) {
      throw await handleApiError(response);
    }

    const result = await response.json();
    console.log(`[API] 리뷰 작성 성공 - reviewId: ${result.data || "unknown"}`);
    return result;
  } catch (error) {
    if (error.name === "TypeError") {
      console.error("[NETWORK ERROR] 네트워크 연결 실패:", error.message);
      throw new Error("네트워크 연결을 확인해주세요.");
    }
    throw error;
  }
}

/**
 * 리뷰 수정
 * PUT /api/review/{rid}
 */
async function updateReview(reviewId, reviewData) {
  try {
    console.log(`[API] 리뷰 수정 요청 - reviewId: ${reviewId}, 별점: ${reviewData.rstar}`);
    const response = await fetch(`${API_BASE_URL}/review/${reviewId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewData),
    });

    if (!response.ok) {
      throw await handleApiError(response);
    }

    const result = await response.json();
    console.log(`[API] 리뷰 수정 성공 - reviewId: ${reviewId}`);
    return result;
  } catch (error) {
    if (error.name === "TypeError") {
      console.error("[NETWORK ERROR] 네트워크 연결 실패:", error.message);
      throw new Error("네트워크 연결을 확인해주세요.");
    }
    throw error;
  }
}

/**
 * 리뷰 삭제
 * DELETE /api/review/{rid}?userId={userId}
 */
async function deleteReview(reviewId, userId) {
  try {
    console.log(`[API] 리뷰 삭제 요청 - reviewId: ${reviewId}, userId: ${userId}`);
    const response = await fetch(`${API_BASE_URL}/review/${reviewId}?userId=${userId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw await handleApiError(response);
    }

    const result = await response.json();
    console.log(`[API] 리뷰 삭제 성공 - reviewId: ${reviewId}`);
    return result;
  } catch (error) {
    if (error.name === "TypeError") {
      console.error("[NETWORK ERROR] 네트워크 연결 실패:", error.message);
      throw new Error("네트워크 연결을 확인해주세요.");
    }
    throw error;
  }
}
