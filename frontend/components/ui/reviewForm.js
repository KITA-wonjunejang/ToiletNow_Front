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

// Bootstrap 모달 사용 (modal-boot.html에서 불러온 모달 활용)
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
    modalElement.addEventListener("hidden.bs.modal", function handler() {
      modalElement.removeEventListener("hidden.bs.modal", handler);

      // success 모달은 항상 true, 나머지는 "네" 버튼을 눌렀을 때만 true
      if (type.startsWith("success")) {
        resolve(true);
      }
      // "아니요" 버튼으로 닫으면 이미 resolve(false) 처리됨
    });

    // "아니요" 버튼 처리 (data-bs-dismiss="modal"로 자동 닫힘)
    const cancelBtn = modalElement.querySelector(".no_btn");
    if (cancelBtn) {
      const handleCancel = () => {
        resolve(false);
      };

      // 기존 이벤트 리스너 제거 후 새로 등록
      const newCancelBtn = cancelBtn.cloneNode(true);
      cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
      newCancelBtn.addEventListener("click", handleCancel);
    }

    // 모달 표시
    modal.show();
  });
}
