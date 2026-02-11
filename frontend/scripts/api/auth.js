console.log('🔥 auth.js 로드됨');

import { auth } from './firebase-config.js';
import {
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const provider = new GoogleAuthProvider();
provider.setCustomParameters({
    prompt: 'select_account'
});

// [수정] 클래스(.)가 아니라 ID를 가져오도록 수정 
const googleLoginBtn = document.getElementById('googleLoginBtn');

const logoutLink = document.getElementById('logoutLink');
const unlinkAccountBtn = document.getElementById('unlinkAccountBtn');

const loginSection = document.getElementById('loginSection');
const userSection = document.getElementById('userSection');

const welcomeMessage = document.getElementById('welcomeMessage');
const userEmail = document.getElementById('userEmail');
const userPhoto = document.getElementById('userPhoto');

/*
   로그인 버튼
*/
if (googleLoginBtn) { // 요소가 있을 때만 이벤트 연결
    googleLoginBtn.addEventListener('click', async () => {
        console.log('🟢 구글 로그인 버튼 클릭됨!'); // 클릭 확인용 로그

        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            console.log('✅ Firebase 로그인 성공:', user);

            const userData = {
                socialId: user.uid,
                email: user.email,
                userName: user.displayName,
                profilePhoto: user.photoURL,
                provider: 'GOOGLE',
                ussocial: 'Y'
            };

<<<<<<< HEAD
            console.log('📤 전송 데이터:', userData);
            const userData = {
                socialId: user.uid,
                email: user.email,
                userName: user.displayName,
                profilePhoto: user.photoURL,
                provider: 'GOOGLE',
                ussocial: 'Y'
            };

            await saveUserToServer(userData);
            await saveUserToServer(userData);
            window.location.href = "/index.html";
=======
        await saveUserToServer(userData);
        window.location.href = "/index.html";
>>>>>>> 231e833003b01da64832a3eb6b99ba5b2a0639df

        } catch (error) {
            console.error('❌ 로그인 실패:', error);
            // 팝업을 닫았을 때 등 에러 처리를 위해 alert는 상황에 따라 생략 가능
            if (error.code !== 'auth/popup-closed-by-user') {
                alert('로그인 중 오류가 발생했습니다: ' + error.message);
            }
        }
    });
} else {
    console.warn("⚠️ googleLoginBtn 버튼을 찾을 수 없습니다.");
}

/*
   Firebase 로그인 상태 감지
*/
onAuthStateChanged(auth, async (user) => {
    if (user) {
        console.log('🔐 로그인 유지 상태:', user.email);

        // 서버 세션 확인
        const isServerLoggedIn = await checkServerSession();

        if (!isServerLoggedIn) {
            console.log('⚠️ 서버 세션 없음 - 재로그인');
            const userData = {
                socialId: user.uid,
                email: user.email,
                userName: user.displayName,
                profilePhoto: user.photoURL,
                provider: 'GOOGLE',
                ussocial: 'Y'
            };
            await saveUserToServer(userData);
<<<<<<< HEAD
        }

        // UI 업데이트
        if (loginSection && userSection) {
            // UI 요소가 확실히 로드되었는지 확인 후 처리
            if (loginSection && userSection) {
                loginSection.classList.add('hidden');
                userSection.classList.remove('hidden');
            }

            if (welcomeMessage) welcomeMessage.textContent = `환영합니다, ${user.displayName}님`;
            if (userEmail) userEmail.textContent = user.email;
            if (userPhoto) userPhoto.src = user.photoURL;
        }

        if (welcomeMessage) welcomeMessage.textContent = `환영합니다, ${user.displayName}님`;
        if (userEmail) userEmail.textContent = user.email;
        if (userPhoto) userPhoto.src = user.photoURL || '../../assets/images/default_profile.png';

        if (!userInfo) {
            userInfo = await getUserInfoFromServer();
            if (userInfo) {
                localStorage.setItem('userInfo', JSON.stringify(userInfo));
                console.log('✅ 서버에서 복원:', userInfo);
            }
        } else {
            console.log('📦 로컬스토리지:', JSON.parse(userInfo));
=======
>>>>>>> 231e833003b01da64832a3eb6b99ba5b2a0639df
        }

        // UI 업데이트
        if (loginSection && userSection) {
            loginSection.classList.add('hidden');
            userSection.classList.remove('hidden');
        }

        if (welcomeMessage) welcomeMessage.textContent = `환영합니다, ${user.displayName}님`;
        if (userEmail) userEmail.textContent = user.email;
        if (userPhoto) userPhoto.src = user.photoURL;

    } else {
        console.log('🔓 로그아웃 상태');

        if (loginSection && userSection) {
            loginSection.classList.remove('hidden');
            userSection.classList.add('hidden');
        }

<<<<<<< HEAD
        localStorage.removeItem('userInfo');
=======
>>>>>>> 231e833003b01da64832a3eb6b99ba5b2a0639df
    }
});

/*
<<<<<<< HEAD
   서버 세션 확인
=======
    서버 세션 확인
>>>>>>> 231e833003b01da64832a3eb6b99ba5b2a0639df
*/
async function checkServerSession() {
    try {
        const response = await fetch('http://127.0.0.1:8081/api/common/me', {
            method: 'GET',
            credentials: 'include'
        });

        const result = await response.json();
        return result.success;

    } catch (error) {
        console.error('❌ 세션 확인 실패:', error);
        return false;
    }
}

/*
   서버에서 사용자 정보 가져오기
*/
async function getUserInfoFromServer() {
    try {
        const response = await fetch('http://127.0.0.1:8081/api/common/me', {
            method: 'GET',
            credentials: 'include'
        });

        const result = await response.json();

        if (result.success && result.data) {
            return {
                userId: result.data.userId,
                userName: result.data.uname,
                email: result.data.uemail,
                ussocial: result.data.ussocial,
                nickname: result.data.unickname,
                picture: result.data.upicture
            };
        }

        return null;

    } catch (error) {
        console.error('❌ 사용자 정보 조회 실패:', error);
        return null;
    }
}

/*
<<<<<<< HEAD
   서버 세션 확인
*/
async function checkServerSession() {
    try {
        const response = await fetch('http://127.0.0.1:8081/api/common/me', {
            method: 'GET',
            credentials: 'include'
        });

        const result = await response.json();
        return result.success;

    } catch (error) {
        console.error('❌ 세션 확인 실패:', error);
        return false;
    }
}

/*
   서버에서 사용자 정보 가져오기
*/
async function getUserInfoFromServer() {
    try {
        const response = await fetch('http://127.0.0.1:8081/api/common/me', {
            method: 'GET',
            credentials: 'include'
        });

        const result = await response.json();

        if (result.success && result.data) {
            return {
                userId: result.data.userId,
                userName: result.data.uname,
                email: result.data.uemail,
                ussocial: result.data.ussocial,
                nickname: result.data.unickname,
                picture: result.data.upicture
            };
        }

        return null;

    } catch (error) {
        console.error('❌ 사용자 정보 조회 실패:', error);
        return null;
    }
}

/*
   서버에 사용자 저장 (기존 로직 유지)
=======
   서버에 사용자 저장
>>>>>>> 231e833003b01da64832a3eb6b99ba5b2a0639df
*/
async function saveUserToServer(userData) {
    try {
        console.log('📤 서버 로그인 요청 진입'); // 함수 호출 확인

        const response = await fetch('http://127.0.0.1:8081/api/common/social-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(userData)
        });

        const result = await response.json();
        console.log('📥 서버 응답:', result);

        // 로컬스토리지 저장
        if (result.success && result.data) {
            const user = {
                userId: result.data.userId,
                userName: result.data.userName,
                email: result.data.email,
                ussocial: result.data.ussocial,
                isNewUser: result.data.isNewUser
            };

            localStorage.setItem('user', JSON.stringify(user));
            console.log('✅ 로컬스토리지 저장:', user);
        }

    } catch (error) {
        console.error('❌ 서버 저장 실패 (백엔드가 켜져있는지 확인하세요):', error);
    }
}

/*
   로그아웃
*/
logoutLink?.addEventListener('click', async (e) => {
    e.preventDefault();

    if (!confirm('로그아웃 하시겠습니까?')) return;

    try {
        // 백엔드 세션 로그아웃 시도 (실패해도 파이어베이스 로그아웃은 진행)
        try {
            await fetch('http://127.0.0.1:8081/api/common/logout', {
                method: 'POST',
                credentials: 'include'
            });
        } catch (err) {
            console.log('백엔드 로그아웃 통신 에러(무시 가능):', err);
        }

        await signOut(auth);
        localStorage.removeItem('user');

        alert('로그아웃 완료');

        window.location.href = "/index.html";
    } catch (error) {
        console.error('❌ 로그아웃 오류:', error);
        localStorage.removeItem('userInfo');
    }
});

/*
   연동 해제
*/
unlinkAccountBtn?.addEventListener('click', async () => {
    if (!confirm('⚠️ 정말로 연동을 해제하시겠습니까?\n모든 데이터가 삭제됩니다.')) return;

    try {
        const response = await fetch(
            'http://127.0.0.1:8081/api/common/delete-user/social',
            {
                method: 'DELETE',
                credentials: 'include'
            }
        );

        const result = await response.json();

        if (response.ok && (result.success || result.code === 200)) {
            await signOut(auth);
<<<<<<< HEAD
            localStorage.removeItem('userInfo');
=======
>>>>>>> 231e833003b01da64832a3eb6b99ba5b2a0639df
            alert('탈퇴 완료');
            localStorage.removeItem("user");
        } else {
            alert(result.message || '탈퇴 처리에 실패했습니다.');
        }

    } catch (error) {
        console.error('❌ 탈퇴 오류:', error);
        alert('서버와 통신 중 오류가 발생했습니다.');
    }
});