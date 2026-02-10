import renderMain from "../main/mainRender.js"; // render 모듈
import * as Map from "../main/main2.js";

let regionInput = null; //지역명 검색해서 받은 값
let map; // 모든 함수에 적용할 수 있도록 전역 변수
let geocoder; // 주소-좌표 변환 객체를 생성합니다

// async : 순서를 지켜야할 때

window.onload = async () => {
    
    renderMain(); // 메인페이지 렌더링
    // selectFilters(); // 편의시설 필터
    // getToiletByRegion(); // 지역명 필터

    
    
};

// 맵 관련 함수들은 여기서 실행
kakao.maps.load(() => {
    
    initMap();
    
    //gpsBtn 누르면 현재 위치 지도에 표시해주기
    document.querySelector('#gpsBtn').addEventListener('click', async e => {
        currentLoc();
    });

});

const initMap = () => {
  return new Promise((resolve) => {

    kakao.maps.load(() => { // SDK load는 앱 전체에서 1번만

    const container = document.getElementById("mapContainer");

    const options = {
        center: new kakao.maps.LatLng(33.450701, 126.570667),
        level: 3
    };

    map = new kakao.maps.Map(container, options);

      //SDK 로드 완료 후 실행해야 함.로드 전에 접근하면 undefined 뜸.
    geocoder = new kakao.maps.services.Geocoder();

    resolve(map);
    });

  });
};

// 현재 위치 찍기
const currentLoc = () => {
  if (!map) return;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const locPosition = new kakao.maps.LatLng(lat, lon);

      displayMarker(locPosition, "현재 위치");
    });
  }
};

// 마커 하나만 생성
const displayMarker = (locPosition, message) => {

  const marker = new kakao.maps.Marker({
    map: map,
    position: locPosition
  });

  const infowindow = new kakao.maps.InfoWindow({
    content: message,
    removable: true
  });

  infowindow.open(map, marker);

//   map.setCenter(locPosition);
  // 지도 중심을 부드럽게 이동시킵니다
  map.panTo(locPosition);
};

// 마커 여러개 (1km 반경 화장실 출력)
const displayAllMarker = (positions) => {
    // title: pos.tname,
    // lat: pos.tlat,
    // lot: pos.tlot

    // positions : 이름, 위도, 경도 정보가 담긴 화장실 객체 
    // positions 순회하면서 좌표 생성 및 마커 등록
    positions.forEach(ele => {
        // 마커를 생성합니다
        new kakao.maps.Marker({
            map: map, // 마커를 표시할 지도
            position: new kakao.maps.LatLng(ele.tlat, ele.tlot), // 마커를 표시할 위치
            title : ele.tname // 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
        });
    });
};


// 지도 중심 이동 : 지역명으로 받기(재사용성 떨어짐)
// const moveTo = (region) => {
//     // 입력한 지역명으로 lat, lot값을 받아와서 지도 기준 점 세팅하기

//     // 주소-좌표 변환 객체를 가져온다.
//     // 주소로 좌표를 검색합니다
//     Map.getGeo().addressSearch(region, function(result, status) {

//         // 정상적으로 검색이 완료됐으면 
//         if (status === kakao.maps.services.Status.OK) {
//             var coords = new kakao.maps.LatLng(result[0].y, result[0].x);
//             // 지도의 중심을 결과값으로 받은 위치로 이동시킵니다 (부드럽게 이동)
//             // Map.getMap() : 화면에 표시되고 있는 지도 객체
//             Map.getMap().panTo(coords);
//         } 
//     });    
// };

// 주소-좌표 변환
const regionToPosition = (region) => {
    // 주소로 좌표를 검색합니다
    Map.getGeo().addressSearch(region, function(result, status) {

        // 정상적으로 검색이 완료됐으면 
        if (status === kakao.maps.services.Status.OK) {
            return [result[0].y, result[0].x]; // 위도, 경도 반환
            // const [lat, lot] = regionToPosition(region);
            // console.log(lat);
        } 
    });   
};

// 지도 중심 이동 : 위도 경도 값 받아서
const moveTo = (lat, lot) => {
    // 입력한 지역명으로 lat, lot값을 받아와서 지도 기준 점 세팅하기
    var coords = new kakao.maps.LatLng(lat, lot);
    // 지도의 중심을 결과값으로 받은 위치로 이동시킵니다 (부드럽게 이동)
    // Map.getMap() : 화면에 표시되고 있는 지도 객체
    Map.getMap().panTo(coords);  
};

// json 값 입력 받아서 마커에 필요한 정보들로 가공 후 마커 찍기
const jsonToMarker = (json) => {
    //json 가공
    let positions = []; // 주변의 화장실 이름, 위도, 경도를 넘겨줄 값

    // 마커를 표시할 위치와 title 객체 배열
    json.forEach(pos => {
        positions.push({
        title: pos.tname,
        lat: pos.tlat,
        lot: pos.tlot
        });
    });
    // Map.displayAllMarker(positions);
};

// 지역명으로 마커 찍기
const setMarkerByRegion = async (region) => {
    // 지역명 넘겨주고 해당 지역의 화장실 json 받아오기
    const json = await getJsonFromRegion(region);
    // json 가공 후 마커 찍기
    jsonToMarker(json);
};

// 지역명으로 json 가져오기
const getJsonFromRegion = async (region) => {
    // CORS 오류 : 크롬 확장자 (Allow CORS)로 해결
    const response = await fetch(`http://localhost:8081/api/toilet/searchDong?dongName=${region}`);
    const json = await response.json();
    console.log(`${region} 주변의 화장실 정보`);
    console.log(json);
    return json;
};

// 좌표으로 json 가져오기
const getJsonFromUserLocation = async () => {
    // 현재 위치 위도 경도
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            lat = position.coords.latitude;
            lon = position.coords.longitude;
            const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lon}`); // lat , lon 값 수정하면 거기 근처 정보를 가져와요
            const json = await response.json();
            console.log("현재위치 주변의 화장실 정보 ");
            console.log(json);
            return json;
        });
    }    
};

// 지역명 검색
const getToiletByRegion = () => {
    // regionFilterInput에서 입력값 가져오기 -> 구, 동
    document.querySelector('#regionFilterInput').addEventListener('keyup', async (e) => {
        if(e.key == 'Enter') {
            regionInput = e.target.value;

            // 지역의 위도 경도 값을 반환해줌
            const [lat, lot] = regionToPosition(regionInput);
            // 지도 중심 이동
            moveTo(lat, lot);

           // 해당 지역의 화장실 마커 찍기
           setMarkerByRegion(regionInput);
        }
    });
};

/*
필터 객체의 value가 true인 값이 모두 참일 때만 화장실 정보 가져옴
*/
const selectFilters = async () => {
    const selectedFilterObj = {
        '별점': false,
        '기저귀 교환대': false,
        '안심': false,
        '장애인용': false
    };
    
    document.querySelector("#searchByFilter").addEventListener('click', async e => {
        const filterBtns = document.querySelectorAll("#filterContainer input");
        filterBtns.forEach((node) => {
            const state = node.nextElementSibling.textContent.trim(); // 클릭한 버튼 명칭(ex. 별점, 안심) = 객체 key
            selectedFilterObj[state] = node.checked; // 체크 여부를 value값으로 넣어줌
        });
        // console.log(selectedFilterObj);

        // 필터 버튼 조회하면서
        // 각 버튼의 값이 true이면 해당 json의 값이 "Y"인 것
        // 선택한 필터만
        const trueFilters = Object.keys(selectedFilterObj)
        .filter(key => selectedFilterObj[key]);

        console.log(trueFilters);

        
        // 지역 검색했으면 지역명으로 지도 출력
        // 안했으면 현재 위치 기준으로 지도 출력
        let lat, lon;

        if(regionInput!=null) {
            //지역명으로 지도 기준점 이동
            //지역명으로 마커 찍기
        }else{
            //현재 위치로 지도 기준점 이동-------------------------------------------------------------------------

            let json = await getJsonFromUserLocation();
            const filterMap = {
                "안심": item => item.talarm === "Y" && item.tcctv === "Y",
                "장애인용": item => item.tdisabled === "Y",
                "기저귀 교환대": item => item.tbaby === "Y"
            };
            
            let allfiltered = json.filter(item =>
                // every = AND
                trueFilters.every(filter => filterMap[filter](item)) // json객체를 넘겨줌. 바로 조건검사할 수 있게
            );
            console.log(allfiltered); // allfiltered : 필터 조건에 맞는 json
            //현재 위치로 마커 찍기
        }
    });
};