import { setKakaoMap, setMarker, setMarkerAll } from "../api/kakaoMap.js";
import { geocode } from "../api/geocode.js";
import renderMain from "../main/mainRender.js"; // render 모듈

let regionInput = null; //지역명 검색해서 받은 값
let filteredJson; //지역명으로 필터링된 json

// async : 순서를 지켜야할 때

window.onload = async () => {
    
    // markUserLocation();

    renderMain(); // 메인페이지 렌더링
    selectFilters(); // 편의시설 필터
    renderByRegionName(); // 지역명 필터
    
};


//현재 위치의 lat, lot 받아오기
// const currentLocation = () => {
//   return new Promise((resolve, reject) => {
//     navigator.geolocation.getCurrentPosition(
//       position => {
//         const { latitude, longitude } = position.coords;
//         resolve({ latitude, longitude });
//       },
//       error => reject(error)
//     );
//   });
// };

// 현재 위치를 중심으로 지도 표시
// const createMap = async () => {
//   // 현재 위치
// //   const {lat, lot} = await currentLocation();
// //   console.log(lat, lot);
//   navigator.geolocation.getCurrentPosition(async (position) => {
//     const { latitude: lat, longitude: lon } = position.coords;
//     console.log(lat, lon);
    
//     const map = await setKakaoMap(lat, lon); // 현재 위치를 지도에 찍어줌
//     console.log(map);
//     // lat , lon 값 수정하면 거기 근처 정보를 가져와요
//     const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lon}`);
//     const json = await response.json();
//     console.log("현재위치 주변의 화장실 정보 ");
//     console.log(json);

//     // json에서 위치 정보를 빼내기
//     //setKakaoMap(lat, lon) -> 여러개를 처리하는 코드 만들기
//     setMarkerAll(map, json);    
//     });
// };

// 지역명 검색에서 input 값 받아서 regionInput에 저장
const renderByRegionName = () => {
    // regionFilterInput에서 입력값 가져오기 -> 구, 동
    document.querySelector('#regionFilterInput').addEventListener('keyup', (e) => {
        if(e.key == 'Enter') {
            regionInput = e.target.value;
            getToiletByRegion(regionInput);
        }
    });
};

const getToiletByRegion = async (region) => {

    // 입력한 지역명으로 lat, lot값을 받아와서 지도를 세팅해야되는데 없음
    // const map = await setKakaoMap(37.50802, 127.062835); // 현재 위치를 지도에 찍어줌(임시)
    // // const map = await setKakaoMap(lat, lon); // 현재 위치를 지도에 찍어줌
    // console.log(map);

    // CORS 오류 : 크롬 확장자 (Allow CORS)로 해결
    // http://localhost:8081/api/toilet/searchDong?dongName=공릉동
    const response = await fetch(`http://localhost:8081/api/toilet/searchDong?dongName=${region}`);
    const json = await response.json();
    console.log(`${region} 주변의 화장실 정보 `);
    console.log(json);
    //json을 이 형식으로 가공하기
    let positions = []; // 주변의 화장실 이름, 위도, 경도를 넘겨줄 값

    // 마커를 표시할 위치와 title 객체 배열
    json.forEach(pos => {
        positions.push({
        title: pos.tname,
        lat: pos.tlat,
        lot: pos.tlot
        });
    });
    renderMap(positions);
};

//gpsBtn 누르면 현재 위치 지도에 표시해주기
const markUserLocation = () => {
    document.querySelector('#gpsBtn').addEventListener('click', async e => {
        await createMap();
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
    
    // 필터 검색 버튼이 있어야함 -> 없으니까 필터 누를 때마다 로딩해야됨 -> 필터를 다 선택한 후에 작동하도록
    //input[type="checkbox"].svgStar:checked
    //버튼들 돌면서 속성이 checked -> 키 값 얻어오기 -> selectedFilterObj[키 값].value=true; 변경
    document.querySelector("#searchByFilter").addEventListener('click', e => {
        
        // 지역명을 입력한 게 아니면 현재 지역을 기준으로

        const filterBtns = document.querySelectorAll("#filterContainer input");
        filterBtns.forEach((node) => {
            const state = node.nextElementSibling.textContent.trim(); // 클릭한 버튼 명칭(ex. 별점, 안심) = 객체 key
            selectedFilterObj[state] = node.checked; // 체크 여부를 value값으로 넣어줌
        });
        console.log(selectedFilterObj);
    });

    //json에서 받아온 값
    if(regionInput!=null) { // 지역 검색 필터 적용 전이면
        const response = await fetch(`http://localhost:8081/api/toilet/searchDong?dongName=${regionInput}`);
        const json = await response.json();
        console.log(`${regionInput} 주변의 화장실 정보 `);
        console.log(json);
        //json을 이 형식으로 가공하기
        let positions = []; // 주변의 화장실 이름, 위도, 경도를 넘겨줄 값

        // 마커를 표시할 위치와 title 객체 배열
        json.forEach(pos => {
            positions.push({
            title: pos.tname,
            lat: pos.tlat,
            lot: pos.tlot
            });
        });
        console.log(positions);
    } else {
        // // 현재 위치 기준으로
        // const {lat, lot} = await currentLocation();
        // const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lot}`);
        // const json = await response.json();
        // console.log("현재위치 주변의 화장실 정보 ");
        // console.log(json);
    }
};