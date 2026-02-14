const BASE_URL = 'http://localhost:8081';
let map = null;

// 맵 생성
export const initMap = () => {
  kakao.maps.load(async() => {
    const container = document.getElementById("mapContainer");

    // 사용자 좌표(없으면 서울)
    let [lat, lon] = await getPosition();

    const options = {
      center: new kakao.maps.LatLng(lat, lon),
      level: 3
    };
    
    map = new kakao.maps.Map(container, options); // 맵 html에 표시

    await markToilet(lat, lon); // 화장실 마커 표시
  });
};


/**
 * 사용자 위치/지역명으로 자표 반환
 * @param {boolean} userLoc 사용자 위치
 * @param {string} region 지역명
 * @returns 좌표
 */
export const getPosition = async (userLoc = true, region = null) => { // 기본값은 사용자 좌표 반환
  if(userLoc) { // 사용자 좌표 반환
    try {
      return await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve([position.coords.latitude, position.coords.longitude]);
          },
          (error) => {
            reject('🌍 위치 권한이 거부되었습니다.'); // error 그대로 전달
          }
        );
      });
    } catch (error) {
      console.warn(error + "기준점: 서울");
      return await getPosition(false, '서울');
    }
  }
  else { // 지역명 좌표 반환
    return new Promise((resolve, reject) => {
      new kakao.maps.services.Geocoder()
        .addressSearch(region, (result, status) => {
        if (status === kakao.maps.services.Status.OK) {
          resolve([result[0].y, result[0].x]); // 위도, 경도
        } else {
          reject(status);
        }
      });
    });
  }
};

/**
 * 좌표/지역명으로 화장실 json 반환
 * @param {string} pLat 위도
 * @param {string} pLon 경도
 * @param {string} pRegion 지역명
 * @returns 
 */
export const getToiletJson = async (pLat=null, pLon=null, pRegion=null) => {
  const [lat, lon] = pRegion ? await getPosition(pRegion) : [pLat, pLon];

  if(lat==null || lon==null) throw new Error('좌표 없음');

  const response = await fetch(`${BASE_URL}/api/toilet/?lat=${lat}&lon=${lon}`);
  if (!response.ok) {
    throw new Error(`json 요청 실패: ${response.status}`);
  }

  return await response.json();
};

// 지도 중심 이동
export const moveTo = (lat, lon) => {
  const locPosition = new kakao.maps.LatLng(lat, lon);
  map.panTo(locPosition);
};

// 현재 위치 기준 화장실 마킹하기
export const markToilet = async (lat, lon) => {
  // 사용자 좌표 (없으면 기준 좌표(서울))
  moveTo(lat, lon);

  try {
    const json = await getToiletJson(lat, lon); // 좌표 기준 화장실 json

    await displayAllMarker(json);

  } catch (e) {
    console.error("화장실 데이터 불러오기 실패:", e);
  }
};


/**
 * 별점 필터 체크 여부
 * @returns boolean 
 */
const isRateChecked = () => {
  return document.querySelector("#filterContainer input#btncheck0").checked;
};

/**
 * 마커 관리하는 함수
 */
const markerManager = {
  markers: [],

  add(marker) {
    this.markers.push(marker);
  },

  clear() {
    this.markers.forEach(m => m.setMap(null));
    this.markers = [];
  }
};

/**
 * 별점 오버레이
 */
const overlayManager = {
  overlays: [],

  add(overlay) {
    this.overlays.push(overlay);
  },

  clear() {
    this.overlays.forEach(o => o.setMap(null));
    this.overlays = [];
  }
};


/**
 * 화장실 개방 여부
 * @param {string} ttime 정시/상시
 * @param {string} toptime 상세 개방시간
 * @returns boolean
 */
const isToiletOpen = (ttime, toptime) => {
  // 형식을 통일
  toptime = ttime != null ? String(toptime) : toptime;
  ttime = ttime != null ? String(ttime) : ttime;

  // 1. 현재 시간 구하기
  const now = new Date(); //Wed Feb 11 2026 14:55:32 GMT+0900 (한국 표준시)
  const currentMinutes = now.getHours() * 60 + now.getMinutes(); // 분으로 합쳐서 계산하려고.

  // 2. 개방 시간과 현재 시간 비교해서 개방 여부 판단
  let startMinutes, endMinutes;

  // 2-1. 상시 개방
  if (ttime == "상시" || toptime == "상시" || toptime == "24시간") {
    return true;
  } else if (toptime.includes("시간")) {
    // 2-2. '시간'으로 표현된 곳은 일단 개방 종료로..
    return false;
  } else {
    // 3. 여러 시간 형식을 하나로 통일해서 계산

    try {
      // 3-1. 시간 형식을 ~로 통일
      toptime = toptime.replace(/-|`|[``]/, "~").replace(/시|[시간]/g, ""); // ~로 통일하고 '시' 제거
      // 3-2. 시작시간 종료시간 분리
      const [startStr, endStr] = toptime.split(/∼|~/); // ~가 특수문자인 경우도 있음;;

      if (toptime.includes(":")) {
        // 3-3. 분 단위(9:00~18:00)
        // 시작시간
        const [startH, startM] = startStr.split(":").map((a) => parseInt(a));
        startMinutes = startH * 60 + startM;

        // 종료시간
        const [endH, endM] = endStr.split(":").map((a) => parseInt(a));
        endMinutes = endH * 60 + endM;
      } else {
        // 시간 단위 (9시~22시)
        startMinutes = startStr * 60;
        endMinutes = endStr * 60;
      }
    } catch (err) {
      console.log("운영시간 가공 오류", toptime);
    }

    // 4. 현재 시간과 비교하기
    // 일반 케이스 (ex. 09:00 ~ 18:00)
    if (startMinutes <= endMinutes) {
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    }
    // 자정 넘어가는 케이스 (ex. 22:00 ~ 06:00)
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  }
};


/**
 * 주변 화장실 마커 찍기
 * @param {json} json 
 */
export const displayAllMarker = async (json) => {
  console.log('마커 표시중•••');

  // 마커 초기화
  markerManager.clear();
  overlayManager.clear();

  try {
    for (const j of json) {

      // 마커 생성   
      var markerImage = new kakao.maps.MarkerImage(
        isToiletOpen(j.ttime, j.toptime) // 개방 여부에 따라 마커색 다르게
          ? "../../assets/images/openMarker.png"
          : "../../assets/images/closeMarker.png",
        new kakao.maps.Size(40, 40) // 마커 이미지의 이미지 크기 입니다
      );

      const marker = new kakao.maps.Marker({
        map: map, // 마커를 표시할 지도
        position: new kakao.maps.LatLng(j.tlat, j.tlot), // 마커를 표시할 위치
        title: j.tname,// 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
        image: markerImage, // 마커 이미지
        clickable: true // 클릭이벤트
      });

      markerManager.add(marker); // 마커 등록

      // 마커 클릭 이벤트 등록
      kakao.maps.event.addListener(marker, "click", async () => {
        document.querySelector("#canvasContent").innerHTML = await detailSlide(j); // 클릭한 화장실의 정보를 넘겨줌

        const myOffcanvas = document.getElementById("toiletDetailCanvas");
        const bsOffcanvas = new bootstrap.Offcanvas(myOffcanvas);
        bsOffcanvas.show();

        myOffcanvas.addEventListener(
          "shown.bs.offcanvas",
          async function () {
            // 로그인 정보 가져오기
            const userInfo = getLoginInfo();
            const currentUserId = userInfo ? userInfo.userId : null;

            // 리뷰 시스템 초기화
            await initToiletReviewPage(j.tid, currentUserId);
          },
          { once: true },
        ); // once: true로 이벤트 한 번만 실행
      });

      // 별점 말풍선
      const avgRate = await getRate(j.tid);
      
      try {
        if (isRateChecked() && avgRate > 0) { // 별점 필터를 클릭한 상태 & 평점이 0점 이상
          let content = `
            <div class='starOverlay'>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-star-fill" viewBox="0 0 16 16">
                    <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
                </svg>
                ${avgRate}
            </div>
          `;

          const overlay = new kakao.maps.CustomOverlay({ //커스텀오버레이
            map: map,
            position: new kakao.maps.LatLng(j.tlat, j.tlot),
            content: content,
            yAnchor: 2
          });
          overlayManager.add(overlay); // 별점 오버레이 등록
        }
      } catch (err) {
        console.warn('별점을 불러오지 못했습니다.', err);
      }
    }
    console.log('👍🏻 마커 표시 완료');
  } catch (err) {
    console.warn("⚠ 화장실 정보를 불러오지 못했습니다.", err);
  }
};

/**
 * 
 * @param {number} tid 별점을 가져올 화장실 아이디
 * @returns 화장실의 평점
 */
export const getRate = async (tid) => {
  const response = await fetch(`${BASE_URL}/api/review/toilet/${tid}/average`);
  const reviewInfo = await response.json();
  return reviewInfo.data.averageRating.toFixed(1);
};

// 길찾기에 쓸 사용자 위치값
const [lat, lon] = await getPosition();

// 마커 클릭시 상세정보 보기
const detailSlide = async (toilet) => {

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
