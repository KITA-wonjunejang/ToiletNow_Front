import renderMain from "../main/mainRender.js"; // render 모듈

let regionInput = null; //지역명 검색해서 받은 값
let map; // 모든 함수에 적용할 수 있도록 전역 변수
let geocoder; // 주소-좌표 변환 객체를 생성합니다
let bounds; // 지도를 재설정할 범위정보
let markers = []; // 마커를 저장하는 배열
let infowindows = []; // 인포윈도우 저장하는 배열
const selectedFilterObj = {
  "별점": false,
  "기저귀 교환대": false,
  "안심": false,
  "장애인용": false,
};
// let hasCurrMarker = false;
let currentMarker = null; // 사용자 위치 마커
// async : 순서를 지켜야할 때

// 🔗 sessionStorage에서 대기중인 화장실 확인
async function checkPendingToilet() {
  console.log("🔍 checkPendingToilet 실행됨");

  const pending = sessionStorage.getItem("pendingToilet");

  if (!pending) {
    console.log("ℹ️ 대기중인 화장실 없음");
    return;
  }

  const { toiletId, reviewId } = JSON.parse(pending);
  console.log("✅ 대기중인 화장실 감지:", { toiletId, reviewId });

  // sessionStorage 클리어
  sessionStorage.removeItem("pendingToilet");

  try {
    console.log("🔄 화장실 정보 가져오는 중...");
    const [lat, lon] = await currentLatLon();
    console.log("📍 현재 위치:", { lat, lon });

    const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lon}`);
    const toilets = await response.json();
    console.log("🚽 받아온 화장실 개수:", toilets.length);

    const toilet = toilets.find((t) => t.tid == toiletId);

    if (!toilet) {
      console.error("❌ 화장실을 찾을 수 없습니다:", toiletId);
      alert("화장실 정보를 찾을 수 없습니다.");
      return;
    }

    console.log("✅ 화장실 찾음:", toilet.tname);

    // DOM이 완전히 로드될 때까지 대기
    const canvasContent = document.querySelector("#canvasContent");
    console.log("📦 canvasContent:", canvasContent ? "존재" : "없음");

    if (!canvasContent) {
      console.error("❌ canvasContent를 찾을 수 없습니다");
      alert("오프캔버스 요소를 찾을 수 없습니다.");
      return;
    }

    console.log("🔄 오프캔버스 생성 중...");
    canvasContent.innerHTML = detailSlide(toilet);

    const myOffcanvas = document.getElementById("toiletDetailCanvas");
    console.log("📦 myOffcanvas:", myOffcanvas ? "존재" : "없음");

    if (!myOffcanvas) {
      console.error("❌ toiletDetailCanvas를 찾을 수 없습니다");
      alert("오프캔버스를 찾을 수 없습니다.");
      return;
    }

    console.log("🔄 오프캔버스 열기 시작...");
    const bsOffcanvas = new bootstrap.Offcanvas(myOffcanvas);
    bsOffcanvas.show();
    console.log("✅ show() 호출 완료");

    myOffcanvas.addEventListener(
      "shown.bs.offcanvas",
      async function () {
        console.log("✅ 오프캔버스 열림 완료");

        const userInfo = getLoginInfo();
        const currentUserId = userInfo ? userInfo.userId : null;
        console.log("👤 사용자 ID:", currentUserId);

        console.log("🔄 리뷰 초기화 중...");
        await initToiletReviewPage(toiletId, currentUserId);
        console.log("✅ 리뷰 초기화 완료");

        setTimeout(() => {
          const targetReview = document.getElementById(`review-${reviewId}`);
          console.log("📍 대상 리뷰:", targetReview ? "찾음" : "못찾음");

          if (targetReview) {
            console.log("🎯 스크롤 시작");
            targetReview.scrollIntoView({ behavior: "smooth", block: "center" });
            targetReview.classList.add("highlight");
            setTimeout(() => targetReview.classList.remove("highlight"), 2000);
          }
        }, 500);
      },
      { once: true },
    );
  } catch (error) {
    console.error("❌ 에러:", error);
    alert("오류가 발생했습니다: " + error.message);
  }
}

window.onload = async () => {
  renderMain(); // 메인페이지 렌더링
  // 지역명 검색 필터
  // regionFilterInput에서 입력값 가져오기 -> 구, 동
  document.querySelector("#regionFilterInput").addEventListener("keyup", async (e) => {
    if (e.key == "Enter") {
      // 엔터 치면 필터 초기화
      const filterBtns = document.querySelectorAll("#filterContainer input");
      filterBtns.forEach((node) => {
        node.checked = false;
      });

      regionInput = e.target.value;

      // 지역의 위도 경도 값을 반환해줌
      try {
        const [lat, lon] = await regionLatLon(regionInput);

        // 해당 위치의 json 값 받아오기
        const json = await getToiletJson(lat, lon);

        // 지도 중심점 이동
        moveTo(lat, lon);
        // map.setBounds(bounds);

        // json 데이터를 넘겨주면 마커 찍기
        displayAllMarker(json, false);
      } catch (err) {
        console.log("정보를 받아오지 못했습니다.", err);
      }
    }
  }); //지역명 검색

  /*
    필터 객체의 value가 true인 값이 모두 참일 때만 화장실 정보 가져옴
    */
  // 필터 버튼 클릭
  document.querySelector("#searchByFilter").addEventListener("click", async (e) => {
    const filterBtns = document.querySelectorAll("#filterContainer input");
    filterBtns.forEach((node) => {
      const state = node.nextElementSibling.textContent.trim(); // 클릭한 버튼 명칭(ex. 별점, 안심) = 객체 key
      selectedFilterObj[state] = node.checked; // 체크 여부를 value값으로 넣어줌
    });
    // 선택한 필터만
    const trueFilters = Object.keys(selectedFilterObj).filter((key) => selectedFilterObj[key]);

    // ✅ 필터 없으면 바로 종료 (제일 먼저!)
    if (trueFilters.length == 0) return;

    try {
      let lat, lon;

      // 지역 검색했으면 지역명으로 지도 출력
      // 안했으면 현재 위치 기준으로 지도 출력
      if (regionInput != null) {
        // 해당 위치의 json 값 받아오기
        [lat, lon] = await regionLatLon(regionInput);
      } else {
        [lat, lon] = await currentLatLon();
      }

      const json = await getToiletJson(lat, lon);

      // 필터링
      const filterMap = {
       "안심": (item) => item.talarm === "Y" && item.tcctv === "Y",
        "장애인용": (item) => item.tdisabled === "Y",
        "기저귀 교환대": (item) => item.tdiaper === "Y",
      };

      // ⭐ 실제 필터는 별점 제외
      const activeFilters = trueFilters.filter((f) => f !== "별점");

      let allfiltered = json.filter((item) =>
        activeFilters.every((filter) => filterMap[filter](item)),
      );

      console.log(json);

      // allfiltered : 필터링 거친 json들
      if (allfiltered.length > 0) {
        displayAllMarker(
          allfiltered,
          selectedFilterObj["별점"] ? true : false, // 별점 필터를 눌렀으면 true값을 줘서 별점이 뜨도록
        );
        // map.setBounds(bounds);
        moveTo(lat, lon);
      } else {
        // 필터에 맞는 화장실이 없으면 아무것도 표시 안되게
        clearAll();
      }
    } catch (err) {
      console.log("정보를 불러올 수 없습니다.", err);
    }
  }); //필터 버튼 클릭
  
};

// 맵 관련 함수들은 여기서 실행
kakao.maps.load(() => {
  //load함수는 전체 파일에서 딱 한 번만 불러오기!!

  initMap();
  checkPendingToilet();

  //gpsBtn 누르면 현재 위치 지도에 표시해주기
  document.querySelector("#gpsBtn").addEventListener("click", async (e) => {
    document.querySelector("#regionFilterInput").value = "";
    regionInput = null;
    // 필터 버튼 초기화
    const filterBtns = document.querySelectorAll("#filterContainer input");
    filterBtns.forEach((node) => {
      node.checked = false; // 모두 다 체크 해제되게
    });

    await currentLoc(); // 사용자의 현재 위치 마커
    await markToiletJsonByUserLoc(); // 사용자 위치 주변 화장실 마커들 찍기
  });

  // 현재 위치랑 맵에서 이동한 위치랑 다르면
});

// SDK 로드 완료 후 실행해야 함.로드 전에 접근하면 undefined 뜸.
// 맵 생성
const initMap = async () => {
  const container = document.getElementById("mapContainer");

  const [lat, lon] = await currentLatLon();
  const options = {
    center: new kakao.maps.LatLng(lat, lon),
    level: 3,
  };

  map = new kakao.maps.Map(container, options);

  // 현재위치의 화장실 마킹
  await markToiletJsonByUserLoc();

  geocoder = new kakao.maps.services.Geocoder();
  // bounds = new kakao.maps.LatLngBounds();
};

// ------------------------위도 경도 값 얻는 함수------------------------

/*
👉 위치 받아오는데 시간 걸림
👉 “나중에 값 줄게”
👉 await로 기다림
*/
// 현재 위치 위도 경도 값 반환하는 함수
const currentLatLon = () => {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve([position.coords.latitude, position.coords.longitude]);
      },
      (error) =>{
        console.log('🌍 위치 권한이 거부되었습니다.', error);
        reject(error); // error 그대로 전달
      }
    );
  });
};

// input 값 다 받고 어짜피 위치 없으면 json을 null로 리턴해줄거임. 그럼 alert창 띄우면됨

// 주소-좌표 변환
const regionLatLon = (region) => {
  return new Promise((resolve, reject) => {
    geocoder.addressSearch(region, (result, status) => {
      if (status === kakao.maps.services.Status.OK) {
        resolve([result[0].y, result[0].x]); // 위도, 경도
      } else {
        reject(status);
      }
    });
  });
};

// 좌표로 화장실json 가져오기
const getToiletJson = async (lat, lon) => {
  const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lon}`); // lat , lon 값 수정하면 거기 근처 정보를 가져와요
  const json = await response.json();
  return json;
};

// 현재 위치 기준 화장실 마킹하기
const markToiletJsonByUserLoc = async () => {
  try {
    // 값 받아올 때까지 기다려줘야함
    const [lat, lon] = await currentLatLon();
    const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lon}`); // lat , lon 값 수정하면 거기 근처 정보를 가져와요
    const json = await response.json();
    displayAllMarker(json, false);
  } catch (err) {
    console.log("현재 위치의 화장실 정보를 불러오지 못했습니다.", err, json);
  }
};

// -------------------------------------------------------------------

// 현재 위치에 마커 찍기
const currentLoc = async () => {
  try {
    // 값 받아올 때까지 기다려줘야함
    const [lat, lon] = await currentLatLon();

    const locPosition = new kakao.maps.LatLng(lat, lon);

    displayMarker(locPosition);
  } catch (err) {
    console.log("좌표 변환 실패", err);
  }
};

// 지도 중심 이동
const moveTo = (lat, lon) => {
  const locPosition = new kakao.maps.LatLng(lat, lon);
  map.panTo(locPosition);
};

// 마커 하나만 생성
const displayMarker = (locPosition) => {
  // 마커 이미지의 이미지 주소입니다
  var imageSrc = "../../assets/images/userLoc.svg";
  // 마커 이미지의 이미지 크기 입니다
  var imageSize = new kakao.maps.Size(40, 40);

  // 마커 이미지를 생성합니다
  var markerImage = new kakao.maps.MarkerImage(imageSrc, imageSize);
  
  if(currentMarker!=null) {
    currentMarker.setMap(null);
  }
  
  currentMarker = new kakao.maps.Marker({
    map: map,
    position: locPosition,
    image: markerImage,
  });

  //   const infowindow = new kakao.maps.InfoWindow({
  //     content: message
  //   });

  //   infowindow.open(map, marker);

    // 지도 중심을 부드럽게 이동시킵니다
    // 만약 이동할 거리가 지도 화면보다 크면 부드러운 효과 없이 이동합니다
    map.panTo(locPosition);
};

// 마커 제거하는 함수
const clearAll = () => {
  // 마커 초기화
  markers.forEach((marker) => marker.setMap(null));
  markers = [];
  // 커스텀 오버레이 초가회
  infowindows.forEach((infowindow) => infowindow.setMap(null));
  infowindows = [];
};

// 화장실 개방 여부 (시간 정보 값 받아서)
const isToiletOpen = (ttime, toptime) => {
  // ttime : 정시/상시
  // toptime : 구체적인 운영시간
  // 문자열로 변환시켜서 형식을 통일 시키기 위함
  toptime = ttime != null ? String(toptime) : toptime;
  ttime = ttime != null ? String(ttime) : ttime;
  console.log(ttime, toptime, typeof toptime);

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

// ---------------------------------------- 별점 평균 얻어오기
const averageFetch = async (tid) => {
  const response = await fetch(`http://localhost:8081/api/review/toilet/${tid}/average`);
  const json = await response.json();
  return json;
};

// 마커 여러개 (1km 반경 화장실 출력)
// hasRateFilter : boolean값.
const displayAllMarker = async (json, hasRateFilter) => {

    // 기존 마커 제거
    clearAll();

    // bounds 초기화
    // bounds = new kakao.maps.LatLngBounds();

    try {
        for (const j of json) {

            // 마커 이미지의 이미지 크기 입니다
            var imageSize = new kakao.maps.Size(40, 40);

            // 마커 이미지를 생성합니다    
            var markerImage = new kakao.maps.MarkerImage(
                // 개방 여부에 따라 다르게 렌더링
                isToiletOpen(j.ttime, j.toptime)
                    ? "../../assets/images/openMarker.png"
                    : "../../assets/images/closeMarker.png",
                imageSize
            );

            // 마커를 생성합니다
            const marker = new kakao.maps.Marker({
                map: map, // 마커를 표시할 지도
                position: new kakao.maps.LatLng(j.tlat, j.tlot), // 마커를 표시할 위치
                title: j.tname,// 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
                image: markerImage, // 마커 이미지 
                clickable: true // 클릭이벤트 설정
            });

            // 클릭 이벤트
            kakao.maps.event.addListener(marker, "click", function () {
              document.querySelector("#canvasContent").innerHTML = detailSlide(j);
              // console.log("클릭클릭");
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

            // 배열에 저장
            markers.push(marker);

            // 별점 정보
            const reviewInfo = await averageFetch(j.tid);
            const avgRate = reviewInfo.data.averageRating.toFixed(1);

            // 별점 말풍선
            let content = `
                <div class='starOverlay'>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-star-fill" viewBox="0 0 16 16">
                        <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
                    </svg>
                    ${avgRate}
                </div>
            `;

      if (hasRateFilter && avgRate > 0) {
        // 평점 0(평점 없으면) 표시 안되게
        // ⭐ 커스텀오버레이 생성
        const infowindow = new kakao.maps.CustomOverlay({
          position: new kakao.maps.LatLng(j.tlat, j.tlot),
          content: content,
          yAnchor: 2,
        });
        infowindow.setMap(map);
        infowindows.push(infowindow);
      }

      //어떤 좌표나 마커들이 지도에 모두 보여야 할 때 좌표들의 정보를 갖는 LatLngBounds를 사용하여
      //좌표들이 모두 보이게 지도의 중심좌표와 레벨을 재설정 할 수 있습니다.
      // bounds.extend(new kakao.maps.LatLng(j.tlat, j.tlot));
    } //화장실 정보들
  } catch (err) {
    console.log("마커를 불러오지 못했습니다.", err);
  }

  // map.setBounds(bounds);
};

// 마커 클릭시 상세정보 보기
// 마커 클릭시 상세정보 보기
const detailSlide = (toilet) => {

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
          <a href="https://map.kakao.com/link/map/${toilet.tname},${toilet.tlat},${toilet.tlot}" target="_blanck" class="btn btn-find-road fw-bold" style="border-radius: 15px; width: 100%; height: 60px">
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
