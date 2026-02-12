function createCommonAlertModal() {
  if (document.getElementById("commonAlertModal")) return;

  const modalHTML = `
    <div class="modal fade" id="commonAlertModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-body text-center">
            <p class="modal_con mb-0" id="commonAlertMessage"></p>
          </div>
          <div class="modal_btn_group justify-content-end">
            <button type="button" class="modal_btn yes_btn" id="commonAlertConfirmBtn">
              확인
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function showAlertModal(message, moveUrl) {
  createCommonAlertModal();

  const messageEl = document.getElementById("commonAlertMessage");
  const confirmBtn = document.getElementById("commonAlertConfirmBtn");
  const modalEl = document.getElementById("commonAlertModal");

  messageEl.textContent = message;

  const modal = new bootstrap.Modal(modalEl);

  confirmBtn.onclick = function () {
    modal.hide();
    if (moveUrl) {
      window.location.href = moveUrl;
    }
  };

  modal.show();
}
