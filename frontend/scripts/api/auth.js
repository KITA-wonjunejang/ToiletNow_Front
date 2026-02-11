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

const googleLoginBtn = document.querySelector('.googleLoginBtn');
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
googleLoginBtn?.addEventListener('click', async () => {
    console.log('🟢 구글 로그인 버튼 클릭');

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

        console.log('📤 전송 데이터:', userData);

        await saveUserToServer(userData);

    } catch (error) {
        console.error('❌ 로그인 실패:', error);
        alert('로그인 중 오류가 발생했습니다.');
    }
});

/*
   Firebase 로그인 상태 감지
*/
onAuthStateChanged(auth, async (user) => {
    if (user) {
        console.log('🔐 로그인 유지 상태');

        loginSection.classList.add('hidden');
        userSection.classList.remove('hidden');

        welcomeMessage.textContent = `환영합니다, ${user.displayName}님`;
        userEmail.textContent = user.email;
        userPhoto.src = user.photoURL;

        // ⭐ 로컬스토리지에서 ussocial 확인
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
            console.log('📦 저장된 ussocial:', userInfo.ussocial);
        }

    } else {
        console.log('🔓 로그아웃 상태');

        loginSection.classList.remove('hidden');
        userSection.classList.add('hidden');

        // ⭐ 로그아웃 시 로컬스토리지 정리
        localStorage.removeItem('userInfo');
    }
});

/*
   서버에 사용자 저장
*/
async function saveUserToServer(userData) {
    const API_BASE_URL = 'http://127.0.0.1:8081/api';

    try {
        console.log('📤 서버 로그인 요청:', userData);

        const response = await fetch(`${API_BASE_URL}/common/social-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(userData)
        });

        const result = await response.json();
        console.log('📥 서버 응답:', result);

        // ⭐ 로그인 성공 시 로컬스토리지에 저장
        if (result.success && result.data) {
            const userInfo = {
                userId: result.data.userId,
                userName: result.data.userName,
                email: result.data.email,
                ussocial: result.data.ussocial,  // ⭐ 추가
                isNewUser: result.data.isNewUser
            };

            localStorage.setItem('userInfo', JSON.stringify(userInfo));
            console.log('✅ 로컬스토리지 저장:', userInfo);
        }

    } catch (error) {
        console.error('❌ 서버 저장 실패:', error);
    }
}

/*
   로그아웃
*/
logoutLink?.addEventListener('click', async (e) => {
    e.preventDefault();

    if (!confirm('로그아웃 하시겠습니까?')) return;

    try {
        await fetch('http://127.0.0.1:8081/api/common/logout', {
            method: 'POST',
            credentials: 'include'
        });

        await signOut(auth);

        // ⭐ 로컬스토리지 정리
        localStorage.removeItem('userInfo');

        alert('로그아웃 완료');

        location.href = "../../index.html";

    } catch (error) {
        console.error('❌ 로그아웃 오류:', error);
    }
});

/*
   연동 해제 (회원 탈퇴)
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

        if (response.ok && result.success) {
            await signOut(auth);

            // ⭐ 탈퇴 시 로컬스토리지 정리
            localStorage.removeItem('userInfo');

            alert('탈퇴 완료');
        } else {
            alert(result.message || '탈퇴 실패');
        }

    } catch (error) {
        console.error('❌ 탈퇴 오류:', error);
    }
});