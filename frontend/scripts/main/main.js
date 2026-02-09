import { setKakaoMap, setMarker } from "../api/kakaoMap.js";
import { geocode } from "../api/geocode.js";
import renderMain from "../main/mainRender.js"; // render 모듈

let regionInput; //지역명 검색해서 받은 값

window.onload = () => {
    renderByRegionName();
    createMap();

    // 메인페이지 렌더링
    renderMain();
    
};

// 현재 위치를 중심으로 지도 표시
const createMap = async () => {
  // 현재 위치
  navigator.geolocation.getCurrentPosition(async (position) => {
    const { latitude: lat, longitude: lon } = position.coords;
    console.log(lat, lon);

    const map = await setKakaoMap(lat, lon); // 현재 위치를 지도에 찍어줌

    console.log(map);

    const response = await fetch(`http://localhost:8081/api/toilet/?lat=${lat}&lon=${lon}`); // lat , lon 값 수정하면 거기 근처 정보를 가져와요
    const json = await response.json();
    console.log("현재위치 주변의 화장실 정보 ");
    console.log(json);
    });
};

// 지역명 검색에서 input 값 받아서 regionInput에 저장
function renderByRegionName() {
    // regionFilterInput에서 입력값 가져오기 -> 구, 동
    document.querySelector('#regionFilterInput').addEventListener('keyup', (e) => {
        if(e.key == 'Enter')
            regionInput = e.target.value;
    });
}

//gpsBtn 누르면 현재 위치 지도에 표시해주기
function markUserLocation() {
    document.querySelector('#gpsBtn').addEventListener('click', e => {
        createMap();
    });
}