// @ts-nocheck

// 별점 선택 UI 생성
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

// 리뷰 작성/수정 폼 생성
function createReviewForm(mode = "create", reviewData = null) {
  const isEdit = mode === "edit";
  const rating = reviewData?.rating || 5; // 기본값 5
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
            placeholder="화장실 이용 경험을 공유해주세요..."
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

// 별점 선택 이벤트 초기화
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

// 확인 모달 생성
function createConfirmModal(type = "submit") {
  const messages = {
    create: {
      title: "리뷰를 등록하시겠습니까?",
      subtitle: "이 작업은 되돌릴 수 없습니다.",
      confirmText: "예",
      cancelText: "아니요",
    },
    submit: {
      title: "리뷰를 수정하시겠습니까?",
      subtitle: "이 작업은 되돌릴 수 없습니다.",
      confirmText: "예",
      cancelText: "아니요",
    },
    delete: {
      title: "리뷰를 삭제하시겠습니까?",
      subtitle: "이 작업은 되돌릴 수 없습니다.",
      confirmText: "예",
      cancelText: "아니요",
    },
    success_create: {
      title: "리뷰가 등록되었습니다",
      confirmText: "확인",
    },
    success_submit: {
      title: "리뷰가 수정되었습니다",
      confirmText: "확인",
    },
    success_delete: {
      title: "리뷰가 삭제되었습니다",
      confirmText: "확인",
    },
  };

  const msg = messages[type];
  const hasCancel = msg.cancelText !== undefined;

  return `
    <div class="modal-overlay" id="confirmModal">
      <div class="modal-card">
        <h3 class="modal-title">${msg.title}</h3>
        ${msg.subtitle ? `<p class="modal-subtitle">${msg.subtitle}</p>` : ""}
        <div class="modal-buttons">
          ${hasCancel ? `<button class="modal-btn modal-btn-cancel" data-action="cancel">${msg.cancelText}</button>` : ""}
          <button class="modal-btn modal-btn-confirm" data-action="confirm">${msg.confirmText}</button>
        </div>
      </div>
    </div>
  `;
}

// 모달 표시
function showModal(type) {
  return new Promise((resolve) => {
    const modalHtml = createConfirmModal(type);
    document.body.insertAdjacentHTML("beforeend", modalHtml);

    const modal = document.getElementById("confirmModal");

    // 버튼 클릭 이벤트
    modal.querySelectorAll(".modal-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        document.body.style.overflow = ""; // 스크롤 복원
        modal.remove();
        // confirm 버튼(예) 누르면 true, cancel 버튼(아니요) 누르면 false
        resolve(action === "confirm");
      });
    });

    // 배경 클릭 방지 (드래그 막기)
    modal.addEventListener("mousedown", (e) => {
      if (e.target === modal) {
        e.preventDefault();
      }
    });

    // 스크롤 방지
    document.body.style.overflow = "hidden";
  });
}
