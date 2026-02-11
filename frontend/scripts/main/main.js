import renderMain from "../main/mainRender.js"; // render 모듈
import * as Map from "../main/main2.js";

let regionInput = null; //지역명 검색해서 받은 값
let map; // 모든 함수에 적용할 수 있도록 전역 변수
let geocoder; // 주소-좌표 변환 객체를 생성합니다

// async : 순서를 지켜야할 때

window.onload = async () => {
    
    renderMain(); // 메인페이지 렌더링
    selectFilters(); // 편의시설 필터
    getToiletByRegion(); // 지역명 필터

};

// 맵 관련 함수들은 여기서 실행
kakao.maps.load(() => { //load함수는 전체 파일에서 딱 한 번만 불러오기!!
    
    initMap();
    
    //gpsBtn 누르면 현재 위치 지도에 표시해주기
    document.querySelector('#gpsBtn').addEventListener('click', async e => {
        currentLoc();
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

    geocoder = new kakao.maps.services.Geocoder();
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


// -------------------------------------------------------------------

// 현재 위치 찍기
const currentLoc = async () => {
    try {
        // 값 받아올 때까지 기다려줘야함
        const [lat, lon] = await currentLatLon();
    
        const locPosition = new kakao.maps.LatLng(lat, lon);
    
        displayMarker(locPosition, "현재 위치");

    } catch (err) {
        console.log("좌표 변환 실패", err);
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

  // 지도 중심을 부드럽게 이동시킵니다
  map.panTo(locPosition);
};

// 마커 여러개 (1km 반경 화장실 출력)
const displayAllMarker = (json) => {
    //json 가공
    // 주변의 화장실 이름, 위도, 경도를 넘겨줄 값
    let positions = [];

    // 마커를 표시할 위치와 title 객체 배열
    // json.forEach(pos => {
    //     positions.push({
    //     title: pos.tname,
    //     lat: pos.tlat,
    //     lon: pos.tlot
    //     });
    // });

    // console.log(positions);

    // // positions : 이름, 위도, 경도 정보가 담긴 화장실 객체 
    // // positions 순회하면서 좌표 생성 및 마커 등록
    // positions.forEach(ele => {
    //     // 마커를 생성합니다
    //     new kakao.maps.Marker({
    //         map: map, // 마커를 표시할 지도
    //         position: new kakao.maps.LatLng(ele.lat, ele.lon), // 마커를 표시할 위치
    //         title : ele.title // 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
    //     });
    // });
    json.forEach(j => {
        // 마커를 생성합니다
        new kakao.maps.Marker({
            map: map, // 마커를 표시할 지도
            position: new kakao.maps.LatLng(j.tlat, j.tlot), // 마커를 표시할 위치
            title : j.tname // 마커의 타이틀, 마커에 마우스를 올리면 타이틀이 표시됩니다
        });
    });
};

// 좌표로 화장실json 가져오기
const getToiletJson = async (lat, lon) => {
    const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lon}`); // lat , lon 값 수정하면 거기 근처 정보를 가져와요
    const json = await response.json();
    return json;
};

// 지역명 검색
const getToiletByRegion = () => {
    // regionFilterInput에서 입력값 가져오기 -> 구, 동
    document.querySelector('#regionFilterInput').addEventListener('keyup', async (e) => {
        if(e.key == 'Enter') {
            regionInput = e.target.value;
            console.log(regionInput);

            // 지역의 위도 경도 값을 반환해줌
            try {
                const [lat, lon] = await regionLatLon(regionInput);

                // 해당 위치의 json 값 받아오기
                const json = await getToiletJson(lat, lon);

                // 지도 중심점 이동
                var coords = new kakao.maps.LatLng(lat, lon);
                map.panTo(coords); 

                // 마커 찍기
                // json 데이터를 넘겨주어서 마커 찍도록
                
                displayAllMarker(json);

            } catch (err) {
                console.log("정보를 받아오지 못했습니다.", err);
            }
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
        //     //지역명으로 지도 기준점 이동
        //     //지역명으로 마커 찍기
        }else{
        //     //현재 위치로 지도 기준점 이동-------------------------------------------------------------------------

            let json = await getJsonFromUserLocation();
        //     const filterMap = {
        //         "안심": item => item.talarm === "Y" && item.tcctv === "Y",
        //         "장애인용": item => item.tdisabled === "Y",
        //         "기저귀 교환대": item => item.tbaby === "Y"
        //     };
            
        //     let allfiltered = json.filter(item =>
        //         // every = AND
        //         trueFilters.every(filter => filterMap[filter](item)) // json객체를 넘겨줌. 바로 조건검사할 수 있게
        //     );
        //     console.log(allfiltered); // allfiltered : 필터 조건에 맞는 json
        //     //현재 위치로 마커 찍기
        }
    });
};