const BASE_URL = 'http://localhost:8081';
let map = null;

// 맵 생성
const initMap = () => {
  kakao.maps.load(async() => {
    const container = document.getElementById("mapContainer");

    // 기본 좌표는 서울
    let [lat, lon] = await getUserOrDefaultLoc();

    const options = {
      center: new kakao.maps.LatLng(lat, lon),
      level: 3
    };
    
    map = new kakao.maps.Map(container, options); // 맵 html에 표시

    await markToilet(); // 화장실 마커 표시
  });
};

// 사용자 좌표값 가져오기. 실패하면 서울
const getUserOrDefaultLoc = async () => {
  try {
    return await currentLatLon();
  } catch (error) {
    console.warn(error + "기준점: 서울");
    return await regionLatLon("서울");
  }
};

// 사용자 좌표 반환
const currentLatLon = () => {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve([position.coords.latitude, position.coords.longitude]);
      },
      (error) => {
        reject('🌍 위치 권한이 거부되었습니다.'); // error 그대로 전달
      }
    );
  });
};


// 지역명 좌표 변환
const regionLatLon = (region) => {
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
};

// 좌표로 화장실json 가져오기
const getToiletByLatLon = async (lat, lon) => {
  const response = await fetch(`${BASE_URL}/api/toilet/?lat=${lat}&lon=${lon}`);
  const json = await response.json();
  return json;
};

/**
 * 지역명으로 화장실 json 가져오기
 * @param {string} region 지역명
 * @returns json
 */
const getToilet = async (region) => {
  const [lat, lon] = await regionLatLon(region);
  const response = await fetch(`${BASE_URL}/api/toilet/?lat=${lat}&lon=${lon}`);
  const json = await response.json();
  return json;
};

// 지도 중심 이동
const moveTo = (lat, lon) => {
  const locPosition = new kakao.maps.LatLng(lat, lon);
  map.panTo(locPosition);
};

// 현재 위치 기준 화장실 마킹하기
const markToilet = async () => {
  // 사용자 좌표 (없으면 기준 좌표(서울))
  let [lat, lon] = await getUserOrDefaultLoc();

  try {
    const response = await fetch(`${BASE_URL}/api/toilet/?lat=${lat}&lon=${lon}`);

    if (!response.ok) throw new Error("서버 에러");

    const json = await response.json();
    displayAllMarker(json, false);

  } catch (e) {
    console.error("화장실 데이터 불러오기 실패:", e);
  }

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
  console.log(ttime!=null?ttime:toptime, toptime!=null?toptime:ttime);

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
 * @param {boolean} hasRateFilter 
 */
const displayAllMarker = async (json, hasRateFilter) => {

  // 마커 초기화
  markerManager.clear();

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
      kakao.maps.event.addListener(marker, "click", function () {
        document.querySelector("#canvasContent").innerHTML = detailSlide(j); // 클릭한 화장실의 정보를 넘겨줌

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
      try {
        const response = await fetch(`${BASE_URL}/api/review/toilet/${j.tid}/average`);
        const reviewInfo = await response.json();
        const avgRate = reviewInfo.data.averageRating.toFixed(1);

        let content = `
          <div class='starOverlay'>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-star-fill" viewBox="0 0 16 16">
                  <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
              </svg>
              ${avgRate}
          </div>
        `;

        if (hasRateFilter && avgRate > 0) {
          // 별점 필터를 클릭한 상태 & 평점이 0점 이상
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
  } catch (err) {
    console.warn("⚠ 화장실 정보를 불러오지 못했습니다.", err);
  }
};