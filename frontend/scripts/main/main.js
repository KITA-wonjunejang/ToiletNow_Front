import { setKakaoMap, setMarker } from "../api/kakaoMap.js";
import { geocode } from "../api/geocode.js";
import renderMain from "../main/mainRender.js"; // render 모듈

let regionInput; //지역명 검색해서 받은 값

// async : 순서를 지켜야할 때

window.onload = async () => {
    renderByRegionName();
    // await createMap();
    // markUserLocation();

    // 메인페이지 렌더링
    renderMain();

    selectFilters();
    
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
const markUserLocation = () => {
    document.querySelector('#gpsBtn').addEventListener('click', async e => {
        await createMap();
    });
};


/*
필터 객체(별점: false, 기저귀 교환대: false, 안심: false, 장애인용: false)
#filterContainer에 클릭이벤트리스너 -> e.target으로 클릭한 textContent 가져옴
필터 객체 순회 -> e.target.textContent.trim()이랑 객체의 key값이랑 일치하면 value를 true로 변경
필터 객체의 value가 true인 값이 모두 참일 때만 화장실 정보 가져옴
*/
const selectFilters = () => {
    document.querySelector("#filterContainer").append(document.createElement('button'));
    const selectedFilterObj = {
        '별점': false,
        '기저귀 교환대': false,
        '안심': false,
        '장애인용': false
    };

    document.querySelector("#filterContainer").addEventListener('click', e => {
        const label = e.target.closest('label');
        if(!label) return;

        console.log(label.textContent.trim());
        const filterBtns = document.querySelectorAll("#filterContainer input");
    filterBtns.forEach((node, idx) => {
        const state = node.nextElementSibling;
        console.log(idx, state.textContent.trim());
        console.log(node.checked);
    });
    });


    // 필터 검색 버튼이 있어야함 -> 없으니까 필터 누를 때마다 로딩해야됨 -> 필터를 다 선택한 후에 작동하도록
    //input[type="checkbox"].svgStar:checked
    //버튼들 돌면서 속성이 checked -> 키 값 얻어오기 -> selectedFilterObj[키 값].value=true; 변경
    const filterBtns = document.querySelectorAll("#filterContainer input");
    filterBtns.forEach((node, idx) => {
        const state = node.nextElementSibling;
        console.log(idx, state.textContent.trim());
        console.log(state.getAttribute('checked'));
    });
    
};