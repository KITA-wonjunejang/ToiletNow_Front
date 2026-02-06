// API Base URL
const API_BASE_URL = "/api";

// 사용자 ID로 리뷰 가져오기
async function fetchReviewsByUserId(userId) {
  try {
    // TODO: 실제 API 호출
    // const response = await fetch(`${API_BASE_URL}/reviews/user/${userId}`);
    // if (!response.ok) throw new Error('API 요청 실패');
    // return await response.json();

    // 임시 하드코딩 데이터 (userId, toiletId 추가)
    return [
      {
        id: 1,
        userId: userId, // 작성자 ID
        toiletId: 101, // 화장실 ID
        rating: 4,
        createdat: "방금 전",
        content: "깨끗하고 좋은 향기가 나요.",
      },
      {
        id: 2,
        userId: userId,
        toiletId: 102,
        rating: 3,
        createdat: "방금 전",
        content: "좋아요",
      },
      {
        id: 3,
        userId: userId,
        toiletId: 103,
        rating: 4,
        createdat: "1시간 전",
        content: "매우 만족합니다.",
      },
    ];
  } catch (error) {
    console.error("사용자 리뷰 불러오기 실패:", error);
    throw error;
  }
}

// 화장실 ID로 리뷰 가져오기
async function fetchReviewsByToiletId(toiletId) {
  try {
    // TODO: 실제 API 호출
    // const response = await fetch(`${API_BASE_URL}/reviews/toilet/${toiletId}`);
    // if (!response.ok) throw new Error('API 요청 실패');
    // return await response.json();

    // 임시 하드코딩 데이터 (userId, toiletId 추가)
    return [
      {
        id: 3,
        userId: "1", // 작성자 ID
        toiletId: toiletId,
        rating: 5,
        createdat: "1시간 전",
        content: "매우 깨끗합니다!",
      },
      {
        id: 4,
        userId: "2",
        toiletId: toiletId,
        rating: 4,
        createdat: "2시간 전",
        content: "쾌적해요",
      },
      {
        id: 5,
        userId: "1", // 동일한 사용자가 작성
        toiletId: toiletId,
        rating: 4,
        createdat: "3시간 전",
        content: "관리가 잘 되어있네요",
      },
      {
        id: 6,
        userId: "3",
        toiletId: toiletId,
        rating: 3,
        createdat: "5시간 전",
        content: "괜찮습니다",
      },
    ];
  } catch (error) {
    console.error("화장실 리뷰 불러오기 실패:", error);
    throw error;
  }
}

// 사용자 정보 가져오기
async function fetchUserInfo(userId) {
  try {
    // TODO: 실제 API 호출
    // const response = await fetch(`${API_BASE_URL}/users/${userId}`);
    // if (!response.ok) throw new Error('API 요청 실패');
    // return await response.json();

    // 임시 하드코딩 데이터
    return {
      id: userId,
      name: "홍길동",
    };
  } catch (error) {
    console.error("사용자 정보 불러오기 실패:", error);
    throw error;
  }
}

// 리뷰 작성
async function createReview(reviewData) {
  try {
    // TODO: 실제 API 호출
    // const response = await fetch(`${API_BASE_URL}/reviews`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(reviewData),
    // });
    // if (!response.ok) throw new Error('API 요청 실패');
    // return await response.json();

    console.log("리뷰 작성:", reviewData);
    return { success: true, id: Date.now() };
  } catch (error) {
    console.error("리뷰 작성 실패:", error);
    throw error;
  }
}

// 리뷰 수정
async function updateReview(reviewId, reviewData) {
  try {
    // TODO: 실제 API 호출
    // const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
    //   method: 'PUT',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(reviewData),
    // });
    // if (!response.ok) throw new Error('API 요청 실패');
    // return await response.json();

    console.log("리뷰 수정:", reviewId, reviewData);
    return { success: true };
  } catch (error) {
    console.error("리뷰 수정 실패:", error);
    throw error;
  }
}

// 리뷰 삭제
async function deleteReview(reviewId) {
  try {
    // TODO: 실제 API 호출
    // const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
    //   method: 'DELETE',
    // });
    // if (!response.ok) throw new Error('API 요청 실패');
    // return await response.json();

    console.log("리뷰 삭제:", reviewId);
    return { success: true };
  } catch (error) {
    console.error("리뷰 삭제 실패:", error);
    throw error;
  }
}
