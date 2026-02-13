import { getPosition } from "../api/map.js";

// 마커 클릭시 상세정보 보기
export default detailSlide = async (toilet) => {

  // 길찾기에 쓸 사용자 위치값
  const [lat, lon] = await getPosition();

  // ttime => 상시,  / toptime => 시간
  console.log(toilet);
  const time = isToiletOpen(toilet.ttime, toilet.toptime) ? toilet.ttime == "상시"
    ? toilet.ttime : toilet.toptime
    : "개방 안함";

  let str = "";
  if (toilet.tdiaper == "Y") {
    str += `<div id="facilityBaby" class="facility-item d-flex align-items-center p-3"
              style="border-radius: 12px; margin-bottom: 0.65em">
              <!-- 아기 아이콘 -->
              <div class="baby-icon me-3"></div>
              <p class="fw-bold" style="font-size: 0.95rem; margin: 0">
                기저귀 교환대
              </p>
            </div>`;
  }
  if (toilet.tdisabled == "Y") {
    str += `<div id="facilityDisabled" class="facility-item d-flex align-items-center p-3"
              style="border-radius: 12px; margin-bottom: 0.65em">
              <!-- 장애인용 아이콘 -->
              <div class="disabledperson-icon me-3"></div>
              <p class="fw-bold" style="font-size: 0.95rem">장애인용</p>
            </div>`;
  }

  if (toilet.tcctv == "Y") {
    str += `<div id="facilityCctv" class="facility-item d-flex align-items-center p-3"
              style="border-radius: 12px; margin-bottom: 0.65em">
              <div class="cctv-icon me-3"></div>
              <p class="fw-bold" style="font-size: 0.95rem">입구 CCTV</p>
            </div>`;
  }

  if (toilet.talarm == "Y") {
    str += `<!--비상벨 -->
            <div id="facilityBell" class="facility-item d-flex align-items-center p-3"
              style="border-radius: 12px; margin-bottom: 0.65em">
              <!-- 비상벨 아이콘 -->
              <div class="warningbell-icon me-3"></div>
              <p class="fw-bold" style="font-size: 0.95rem">비상벨</p>
            </div>`;
  }

  if (str.trim() == "") {
    str += ` <div id="facilityNone"
              class="facility-item d-flex align-items-center p-3"
              style="border-radius: 12px; margin-bottom: 0.65em">
              <p class="fw-bold" style="font-size: 0.95rem; width: 100%; text-align: center;">
                편의 시설이 존재하지 않습니다.
              </p>
            </div>
        </div>`;
  }

  return `
    <div style="padding: 0; position: relative;">
    <!-- 슬라이드 화면 영역 -->
    <div class="detail-container mx-auto shadow-sm" id="detailSlide" style="
          border-radius: 20px 20px 0 0;
          height: 100%;
          overflow-y: auto;
          background: #fff;
          padding-bottom: 100px;
        ">
      <!-- 닫기 버튼 -->
      <div class="position-relative">
        <!-- 닫기 버튼 -->
        <!-- 부트스트랩을 이용해서 닫을거면 data-bs-dismiss="offcanvas"가 있어야 함(추가되어 있음) -->
        <button type="button" class="btn-close position-absolute bg-white close-slide" data-bs-dismiss="offcanvas"
          style="font-size: 0.8rem"></button>
      </div>

      <!-- 화장실 정보-->
      <div class="detail-content">
        <!-- 화장실 명, 내 위치에서의 거리 -->
        <div class="mb-4">
          <h2 id="toiletName" class="fw-bold" style="margin-bottom: 10px">
            ${toilet.tname}
          </h2>

          <div class="distance-row">
            <img src="../../assets/images/map.png" alt="지도 아이콘" style="margin-right: 10px" />
            <p id="distance" class="fw-bold d-flex align-items-center"
              style="font-size: 0.9rem; margin: 0; color: #999">
              ${Math.floor(toilet.distance * 1000)}m
            </p>
          </div>
        </div>
        <!-- 화장실 운영 시간 -->
        <div class="d-flex align-content-start p-3" style="
              background-color: #f8fafc;
              border: 1px solid #f1f1f1;
              border-radius: 15px;
              margin-bottom: 40px;
            ">
          <!-- 시계 아이콘 -->
          <div class="clock-icon me-3"></div>

          <!-- 개방 정보 -->
          <div class="open-info">
            <p class="fw-bold" style="font-size: 0.8em; color: #999">개방 시간</p>

            <p id="openingHours" class="fw-bold" style="font-size: 1.1em">${time}</p>

            <!-- 개방 상태 -->
            <p id="toiletStatus" class="fw-bold" style="font-size: 0.8em"></p>
          </div>
        </div>

        <!-- 화장실 편의시설 정보 -->
        <div class="facility-section">
          <h6 class="fw-bold d-flex align-items-center" style="margin-bottom: 20px">
            <img src="../../assets/images/safety.png" alt="안심/안전 정보와 편의시설 아이콘" class="me-2" />
            안심/안전 정보 & 편의 시설
          </h6>
          ${str}
        </div>
        <!-- 화장실 편의시설 정보 끝 -->

        <!-- 구분선 -->
        <hr class="my-4" style="border-top: 8px solid #f1f1f1; margin: 0 -20px" />

        <!-- 리뷰 섹션 (화장실 리뷰 페이지 병합) -->
        <div class="review-section">
          <h5 class="fw-bold mb-4">리뷰</h5>

          <!-- 리뷰 작성 폼 영역 -->
          <div id="reviewContainer"></div>

          <!-- 리뷰 목록 영역 -->
          <div id="toiletReviewList" class="review-list"></div>
        </div>
        <div class="d-flex justify-content-center">
          <a href="https://map.kakao.com/link/from/내 위치,${lat},${lon}/to/${toilet.tname},${toilet.tlat},${toilet.tlot}" target="_blanck" class="btn btn-find-road fw-bold" style="border-radius: 15px; width: 100%; height: 60px">
            길찾기
          </a>
        </div>
      </div>
      <!-- 화장실 정보 끝 -->
    </div>
    <!-- 슬라이드 화면 영역 끝 -->
    </div> 

 

      <!-- 리뷰 등록 모달 -->
  <div class="modal fade" id="createReviewModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="false" >
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body text-center">
          <p class="modal_con mb-0">리뷰를 등록하시겠습니까?</p>
        </div>
        <div class="modal_btn_group">
          <button type="button" class="modal_btn no_btn" data-bs-dismiss="modal">아니요</button>
          <button type="button" class="modal_btn yes_btn" id="createReviewConfirm">네</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 리뷰 등록 완료 모달 -->
  <div class="modal fade" id="successCreateModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="false">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body text-center">
          <p class="modal_con mb-0">리뷰가 등록되었습니다.</p>
        </div>
        <div class="modal_btn_group justify-content-end">
          <button type="button" class="modal_btn yes_btn" data-bs-dismiss="modal">확인</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 리뷰 수정 모달 -->
  <div class="modal fade" id="submitReviewModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="false">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body text-center">
          <p class="modal_con">리뷰를 수정하시겠습니까?</p>
        </div>
        <div class="modal_btn_group">
          <button type="button" class="modal_btn no_btn" data-bs-dismiss="modal">아니요</button>
          <button type="button" class="modal_btn yes_btn" id="submitReviewConfirm">네</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 리뷰 수정 완료 모달 -->
  <div class="modal fade" id="successSubmitModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="false">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body text-center">
          <p class="modal_con mb-0">리뷰가 수정되었습니다.</p>
        </div>
        <div class="modal_btn_group justify-content-end">
          <button type="button" class="modal_btn yes_btn" data-bs-dismiss="modal">확인</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 리뷰 삭제 모달 -->
  <div class="modal fade" id="deleteReviewModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="false">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body text-center">
          <p class="modal_con">
            리뷰를 삭제하시겠습니까?
            <span>이 작업은 변경할 수 없습니다.</span>
          </p>
        </div>
        <div class="modal_btn_group">
          <button type="button" class="modal_btn no_btn" data-bs-dismiss="modal">아니요</button>
          <button type="button" class="modal_btn yes_btn" id="deleteReviewConfirm">네</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 리뷰 삭제 완료 모달 -->
  <div class="modal fade" id="successDeleteModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="false">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body text-center">
          <p class="modal_con mb-0">리뷰가 삭제되었습니다.</p>
        </div>
        <div class="modal_btn_group justify-content-end">
          <button type="button" class="modal_btn yes_btn" data-bs-dismiss="modal">확인</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 에러 모달 -->
  <div class="modal fade" id="errorModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="false">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body text-center">
          <p class="modal_con mb-0" id="errorModalMessage">오류가 발생했습니다.</p>
        </div>
        <div class="modal_btn_group justify-content-end">
          <button type="button" class="modal_btn error_btn" data-bs-dismiss="modal">확인</button>
        </div>
      </div>
    </div>
  </div>
`;
};