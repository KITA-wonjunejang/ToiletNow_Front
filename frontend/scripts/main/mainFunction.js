let regionInput; //지역명 검색해서 받은 값
let currentLocation; //현재 위치

window.onload = () => {
    //초기에는 반경 1km의 화장실 배열을 넘겨줘서 맵에 렌더링
    // renderToilet(initArray);
        
    renderByRegionName(); // 지역명 검색
    renderByFilter(); // 필터 검색
    markUserLocation(); // 사용자 현재 위치 지도에 마킹
};

// 지역명 검색에서 input 값 받아서 해당 지역의 화장실 정보를 맵에 렌더링
function renderByRegionName() {
    // regionFilterInput에서 입력값 가져오기 -> 구, 동
    document.querySelector('#regionFilterInput').addEventListener('keyup', (e) => {
        if(e.key == 'Enter')
            regionInput = e.target.value;
    });
    currentLocation = regionInput;
}


function renderByFilter() {
    
    // 필터 버튼의 element를 배열에 저장한다.
    const filterBtns = document.querySelector('#filterContainer').childNodes; // NodeList는 이터러블

    
    // 필터배열을 for문 돌면서 클릭리스너를 달아준다.
    for(let btn of filterBtns) {
        btn.addEventListener('click', (e) => {
            // json으로 response 받아옴
            
            // 선택된 필터
            
            // 데이터베이스의 값과 대조하여 Y인 값들만 가져와서 배열에 저장
            // 첫 필터링: 검색한 지역명 / 검색한 지역명이 없다면 현재 위치

        });
    }
}
 
// 화장실 정보를 맵에 렌더링
function renderToilet(regionArray) {
    // renderArray(화장실의 위치 정보가 저장됨)로 렌더링
    return;
}


//gpsBtn 누르면 현재 위치 지도에 표시해주기
function markUserLocation() {
    document.querySelector('#gpsBtn').addEventListener('click', e => {
        createMap();
    });
}