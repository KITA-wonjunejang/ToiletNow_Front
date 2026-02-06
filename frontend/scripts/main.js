
let regionInput; //지역명 검색해서 받은 값
let currentLocation; //현재 위치
let renderArray; // 지도에 표시할 화장실 객체를 담을 배열
let isLogin = false; // 로그인 여부

window.onload = () => {

    //초기에는 반경 1km의 화장실 배열을 넘겨줘서 맵에 렌더링
    // renderToilet(initArray);
        
    renderByRegionName(); // 지역명 검색
    renderByFilter(); // 필터 검색
    markUserLocation(); // 사용자 현재 위치 지도에 마킹
    openSideMenu(); // 사이드바 표시
    closeSideMenu(); // 사이드바 숨기기

    // 메뉴 페이지 로그인전후
    if(isLogin) {
        document.querySelector('#afterLoginContainer').classList.replace('d-none', 'd-block');
    }else {
        document.querySelector('#beforeLoginContainer').classList.replace('d-none', 'd-block');
    }

    renderFilter();

};

// 함수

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

//메뉴 버튼 누르면 메뉴사이드바 표시(transition 적용)
function openSideMenu() {
    document.querySelector('#menuBtn').addEventListener('click', e => {
        // 부트스트랩의 display 클래스명을 바꿔줌
        document.querySelector('#menuSideBar').classList.toggle('isOpen');

    });
}

//메뉴 버튼 누르면 메뉴사이드바 닫기
function closeSideMenu() {
    document.querySelector('#closeBtn').addEventListener('click', e => {
        document.querySelector('#menuSideBar').classList.remove('isOpen');
    });
}


// // 출력 함수
// const render = studentArr => {
//     for (let student of studentArr) { // 배열 내의 객체 수만큼 반복
//         const eachRow = `
//             <tr>
//                 <td>${student.num}</td>
//                 <td>${student.name}</td>
//                 <td class='score'>${student.kor}</td>
//                 <td class='score'>${student.eng}</td>
//                 <td class='score'>${student.math}</td>
//                 <td class='score'>${student.kor + student.eng + student.math}</td>
//                 <td>
//                     <button class='delBtn' data-num='${student.num}'>삭제</button>
//                 </td>
//             </tr>
//         `;
//         document.querySelector('tbody').innerHTML += eachRow;
//     }

//     // 삭제 이벤트리스너 등록
//     // delBtn이라는 클래스를 가진 button들을 클릭하면 deleteRow함수에 이벤트객체 전달
//     [...document.querySelectorAll('.delBtn')].forEach(delBtn => {
//         delBtn.addEventListener('click', e => deleteRow(e));
//     });

// };

const renderFilter = () => {
    const filterArray = ['별점', '기저귀 교환대', '안심', '장애인용'];
    const filterIconArray = [
        '<path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z"/>',
        '<path d="M5.757 1.071a.5.5 0 0 1 .172.686L3.383 6h9.234L10.07 1.757a.5.5 0 1 1 .858-.514L13.783 6H15a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1v4.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 1 13.5V9a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h1.217L5.07 1.243a.5.5 0 0 1 .686-.172zM2 9v4.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V9zM1 7v1h14V7zm3 3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 4 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 6 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 8 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 1 .5-.5m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 1 .5-.5"/>',
        
        '<path d="M4.04 7.43a4 4 0 0 1 7.92 0 .5.5 0 1 1-.99.14 3 3 0 0 0-5.94 0 .5.5 0 1 1-.99-.14M4 9.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5zm1 .5v3h6v-3h-1v.5a.5.5 0 0 1-1 0V10z"/>' + 
    '<path d="M6 2.341V2a2 2 0 1 1 4 0v.341c2.33.824 4 3.047 4 5.659v5.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 13.5V8a6 6 0 0 1 4-5.659M7 2v.083a6 6 0 0 1 2 0V2a1 1 0 0 0-2 0m1 1a5 5 0 0 0-5 5v5.5A1.5 1.5 0 0 0 4.5 15h7a1.5 1.5 0 0 0 1.5-1.5V8a5 5 0 0 0-5-5"/>';
        
        '<path d="M5.338 1.59a61 61 0 0 0-2.837.856.48.48 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.7 10.7 0 0 0 2.287 2.233c.346.244.652.42.893.533q.18.085.293.118a1 1 0 0 0 .101.025 1 1 0 0 0 .1-.025q.114-.034.294-.118c.24-.113.547-.29.893-.533a10.7 10.7 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.8 11.8 0 0 1-2.517 2.453 7 7 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7 7 0 0 1-1.048-.625 11.8 11.8 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 63 63 0 0 1 5.072.56"/>'
         + '<path d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0"/>',
        '<path d="M12 3a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3m-.663 2.146a1.5 1.5 0 0 0-.47-2.115l-2.5-1.508a1.5 1.5 0 0 0-1.676.086l-2.329 1.75a.866.866 0 0 0 1.051 1.375L7.361 3.37l.922.71-2.038 2.445A4.73 4.73 0 0 0 2.628 7.67l1.064 1.065a3.25 3.25 0 0 1 4.574 4.574l1.064 1.063a4.73 4.73 0 0 0 1.09-3.998l1.043-.292-.187 2.991a.872.872 0 1 0 1.741.098l.206-4.121A1 1 0 0 0 12.224 8h-2.79zM3.023 9.48a3.25 3.25 0 0 0 4.496 4.496l1.077 1.077a4.75 4.75 0 0 1-6.65-6.65z"/>'
    ];
    document.querySelector("#filterContainer").innerHTML = '';
    let filterBtns ='';
    for(const i in filterArray) {

        filterBtns += `
        w   <input type="checkbox" class="btn-check" id="btncheck${i}" autocomplete="off">
            <label class="svgStar btn btn-outline-dark btn-sm rounded-5 mt-2" for="btncheck${i}">
                <div class="d-flex align-items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-star me-1">
                    ${filterIconArray[i]}
                    </svg>
                    ${filterArray[i]}
                </div>
            </label>
        `;
    }
    document.querySelector("#filterContainer").innerHTML = filterBtns;
};