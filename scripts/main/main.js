import renderMain from "../main/mainRender.js"; // render 모듈

let regionInput = null; //지역명 검색해서 받은 값
let map; // 모든 함수에 적용할 수 있도록 전역 변수
let geocoder; // 주소-좌표 변환 객체를 생성합니다
let bounds; // 지도를 재설정할 범위정보
let markers = []; // 마커를 저장하는 배열
let infowindows = []; // 인포윈도우 저장하는 배열
const selectedFilterObj = {
    '별점': false,
    '기저귀 교환대': false,
    '안심': false,
    '장애인용': false
};
let hasCurrMarker = false;
// async : 순서를 지켜야할 때

window.onload = async () => {

    renderMain(); // 메인페이지 렌더링

    // 지역명 검색 필터
    // regionFilterInput에서 입력값 가져오기 -> 구, 동
    document.querySelector('#regionFilterInput').addEventListener('keyup', async (e) => {
        if (e.key == 'Enter') {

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
    document.querySelector("#searchByFilter").addEventListener('click', async e => {

        const filterBtns = document.querySelectorAll("#filterContainer input");
        filterBtns.forEach((node) => {
            const state = node.nextElementSibling.textContent.trim(); // 클릭한 버튼 명칭(ex. 별점, 안심) = 객체 key
            selectedFilterObj[state] = node.checked; // 체크 여부를 value값으로 넣어줌
        });

        // 필터 버튼 조회하면서
        // 각 버튼의 값이 true이면 해당 json의 값이 "Y"인 것
        // 선택한 필터만
        const trueFilters = Object.keys(selectedFilterObj)
            .filter(key => selectedFilterObj[key]);

        // 선택된 필터가 없다면! 굳이 다시 렌더링할 필요가 없음.
        if (trueFilters.length === 0) {
            // e.preventDefault();   // 기본 동작 막기 (a태그 등)
            // e.stopPropagation();  // 이벤트 전파 막기 (선택)
            return;
        }

        // 지역 검색했으면 지역명으로 지도 출력
        // 안했으면 현재 위치 기준으로 지도 출력
        try {
            let lat, lon;
            if (regionInput != null) {
                // 해당 위치의 json 값 받아오기
                [lat, lon] = await regionLatLon(regionInput);
            } else {
                [lat, lon] = await currentLatLon();
            }

            const json = await getToiletJson(lat, lon);

            // 필터링
            const filterMap = {
                "안심": item => item.talarm === "Y" && item.tcctv === "Y",
                "장애인용": item => item.tdisabled === "Y",
                "기저귀 교환대": item => item.tbaby === "Y"
            };

            // ⭐ 실제 필터는 별점 제외
            const activeFilters = trueFilters.filter(f => f !== '별점');

            let allfiltered = json.filter(item =>
                activeFilters.every(filter => filterMap[filter](item))
            );

            // allfiltered : 필터링 거친 json들

            if (allfiltered.length > 0) {
                displayAllMarker(
                    allfiltered,
                    selectedFilterObj['별점'] ? true : false // 별점 필터를 눌렀으면 true값을 줘서 별점이 뜨도록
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

    });//필터 버튼 클릭

};

// 맵 관련 함수들은 여기서 실행
kakao.maps.load(() => { //load함수는 전체 파일에서 딱 한 번만 불러오기!!

    initMap();

    //gpsBtn 누르면 현재 위치 지도에 표시해주기
    document.querySelector('#gpsBtn').addEventListener('click', async e => {

        document.querySelector("#regionFilterInput").value = "";
        regionInput = null;
        // 필터 버튼 초기화
        const filterBtns = document.querySelectorAll("#filterContainer input");
        filterBtns.forEach((node) => {
            node.checked = false; // 모두 다 체크 해제되게
        });

        if(!hasCurrMarker) {
            await markToiletJsonByUserLoc();
            currentLoc();
        }


    });
});

// SDK 로드 완료 후 실행해야 함.로드 전에 접근하면 undefined 뜸.
// 맵 생성
const initMap = async () => {
    const container = document.getElementById("mapContainer");

    const [lat, lon] = await currentLatLon();
    const options = {
        center: new kakao.maps.LatLng(lat, lon),
        level: 3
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
                resolve([
                    position.coords.latitude,
                    position.coords.longitude
                ]);
            },
            (error) => reject(error)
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
    }catch (err) {
        console.log('현재 위치의 화장실 정보를 불러오지 못했습니다.', err, json);
    }
};

//-------------------------------------------------------------------

// 버그 수정용
const bug = (str) => {
    console.log(str);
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

    const marker = new kakao.maps.Marker({
        map: map,
        position: locPosition,
        image: markerImage
    });

    //   const infowindow = new kakao.maps.InfoWindow({
    //     content: message
    //   });

    //   infowindow.open(map, marker);

    // 지도 중심을 부드럽게 이동시킵니다
    // 만약 이동할 거리가 지도 화면보다 크면 부드러운 효과 없이 이동합니다
    map.panTo(locPosition);
    hasCurrMarker = true;
};

// 마커 제거하는 함수
const clearAll = () => {
    // 마커 초기화
    markers.forEach(marker => marker.setMap(null));
    markers = [];
    // 커스텀 오버레이 초가회
    infowindows.forEach(infowindow => infowindow.setMap(null));
    infowindows = [];
};

// 화장실 개방 여부 (시간 정보 값 받아서)
const isToiletOpen = (ttime, toptime) => {
    // ttime : 정시/상시
    // toptime : 구체적인 운영시간
    // 문자열로 변환시켜서 형식을 통일 시키기 위함
    toptime = ttime!=null ? String(toptime) : toptime;
    ttime = ttime!=null ? String(ttime) : ttime;
    console.log(ttime, toptime, typeof(toptime));

    // 1. 현재 시간 구하기
    const now = new Date(); //Wed Feb 11 2026 14:55:32 GMT+0900 (한국 표준시)
    const currentMinutes = now.getHours() * 60 + now.getMinutes(); // 분으로 합쳐서 계산하려고.

    // 2. 개방 시간과 현재 시간 비교해서 개방 여부 판단
    let startMinutes, endMinutes;

    // 2-1. 상시 개방
    if (ttime == '상시' || toptime == '상시' || toptime == '24시간') {
        return true;
    } else if (toptime.includes('시간')) { // 2-2. '시간'으로 표현된 곳은 일단 개방 종료로..
        return false;
    }
    else {
        // 3. 여러 시간 형식을 하나로 통일해서 계산

        try {
            // 3-1. 시간 형식을 ~로 통일
            toptime = toptime.replace(/-|`|[``]/, '~').replace(/시|[시간]/g, ''); // ~로 통일하고 '시' 제거
            // 3-2. 시작시간 종료시간 분리
            const [startStr, endStr] = toptime.split(/∼|~/); // ~가 특수문자인 경우도 있음;;

            if (toptime.includes(":")) { // 3-3. 분 단위(9:00~18:00)
                // 시작시간
                const [startH, startM] = startStr.split(":").map(a => parseInt(a));
                startMinutes = startH * 60 + startM;

                // 종료시간
                const [endH, endM] = endStr.split(":").map(a => parseInt(a));
                endMinutes = endH * 60 + endM;
            } else { // 시간 단위 (9시~22시)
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
}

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
            kakao.maps.event.addListener(marker, 'click', function () {
                // console.log('a');
                // 해당 지도의 (j.tid) 상세페이지 표시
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

            if (hasRateFilter && avgRate > 0) { // 평점 0(평점 없으면) 표시 안되게
                // ⭐ 커스텀오버레이 생성
                const infowindow = new kakao.maps.CustomOverlay({
                    position: new kakao.maps.LatLng(j.tlat, j.tlot),
                    content: content,
                    yAnchor: 2
                });
                infowindow.setMap(map);
                infowindows.push(infowindow);
            }


            //어떤 좌표나 마커들이 지도에 모두 보여야 할 때 좌표들의 정보를 갖는 LatLngBounds를 사용하여 
            //좌표들이 모두 보이게 지도의 중심좌표와 레벨을 재설정 할 수 있습니다.
            // bounds.extend(new kakao.maps.LatLng(j.tlat, j.tlot));
        }//화장실 정보들
    } catch (err) {
        console.log('마커를 불러오지 못했습니다.', err);
    }

    // map.setBounds(bounds);
};

