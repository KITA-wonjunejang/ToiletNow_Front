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
    // regionFilterInput에서 입력값 가져오기 -> 지역명
    // ??? 지금은 키보드에 치는 동안 계속 입력값을 받아오는데 엔터쳤을 때만 받아오는 방법은 없나?
    document.querySelector('#regionFilterInput').addEventListener('keyup', (e) => {
        if(e.key == 'Enter')
            regionInput = e.target.value;
        console.log(regionInput);
    });
    currentLocation = regionInput;
    // 받아온 지역명과 같은 TREGION을 가지고 있는 화장실 정보 객체 배열에 저장하기
    // 배열을 지도에 렌더링
    // renderToilet(ARRAYR); // ARRAYR: 필터링된 배열
}


function renderByFilter() {
    
    // 필터 버튼의 element를 배열에 저장한다.
    const filterBtns = document.querySelector('#filterContainer').childNodes; // NodeList는 이터러블

    
    // 필터배열을 for문 돌면서 클릭리스너를 달아준다.
    for(let btn of filterBtns) {
        btn.addEventListener('click', (e) => {
            
            // 선택된 필터
            // e.target.textContent.trim(); //trim: 공백이 많이 나와서

            // 버튼은 여러개 선택도 가능해야함
            // json으로 response 받아옴

            
            // 데이터베이스의 값과 대조하여 Y인 값들만 가져와서 배열에 저장
            // 첫 필터링: 검색한 지역명 / 검색한 지역명이 없다면 현재 위치
            switch(e.target.textContent.trim()) {
                case '별점':
                    // 현재 지도에 렌더링된 화장실의 별점 평점 값을 가져와서 마커 위에 표시한다.
                   
                    break;
                case '기저귀 교환대':
                    //DB에서 TDIAPER의 값이 Y인 화장실의 TLAT, TLOT, TADDR 정보를 받아오기
                    
                    break;
                case '안심':
                    
                    //DB에서 TALARM, TCCTV의 값이 Y인 화장실의 정보를 받아오기
                    
                    
                    break;
                case '장애인용':
                    //DB에서 TDISABLED의 값이 Y인 화장실의 정보를 받아오기
                    
                    break;
            }


        });
    }
}

// 배열을 초기화 하고(하나의 배열로 쓰니까) 파라미터로 받은 배열로 지도에 렌더링하는 함수
function putDatas(renderArray) {
    renderArray = [];
    renderToilet(renderArray);
}
 
// 화장실 정보를 맵에 렌더링
function renderToilet(regionArray) {
    // renderArray(화장실의 위치 정보가 저장됨)로 렌더링
    return;
}


//gpsBtn 누르면 현재 위치 지도에 표시해주기
function markUserLocation() {
    document.querySelector('#gpsBtn').addEventListener('click', e => {
        console.log('내 위치');
    });
}
