// signup.js 파일 상단에 추가
document.addEventListener('DOMContentLoaded', () => {
  // 1. 저장된 동의 상태 가져오기
  const isAgreed = localStorage.getItem('termsAgreed');

  // 2. HTML 내의 동의 체크박스 요소를 가져옵니다. 
  // (HTML 내 체크박스에 id="termsCheckbox" 가 있다고 가정합니다)
  const termsCheckbox = document.getElementById('termsCheckbox');

  if (isAgreed === 'true' && termsCheckbox) {
    // 3. 체크박스를 체크 상태로 변경
    termsCheckbox.checked = true;

    // 4. 사용한 데이터는 삭제 (다음에 새로 들어올 때를 위해)
    localStorage.removeItem('termsAgreed');
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signupForm');
  const uEmail = document.getElementById('uEmail');
  const uPassword = document.getElementById('uPassword');
  const uPasswordConfirm = document.getElementById('uPasswordConfirm');


  let emailCheckMsg = document.getElementById('emailCheckMsg');
  if (!emailCheckMsg) {
    emailCheckMsg = document.createElement('p');
    emailCheckMsg.id = 'emailCheckMsg';
    emailCheckMsg.className = 'status-msg';
    const emailGroup = uEmail.closest('.input-group');
    emailGroup.insertAdjacentElement('afterend', emailCheckMsg);
  }


  const pwMatchMsg = document.getElementById('pwMatchMsg');

  let isEmailChecked = false;

  //   localhost 먼저(주소창에서 성공한 값), 실패하면 127 재시도
  const API_BASES = [
    "http://localhost:8081",
    "http://127.0.0.1:8081"
  ];

  async function fetchJsonWithFallback(path, options = {}) {
    let lastErr = null;

    for (const base of API_BASES) {
      const url = `${base}${path}`;
      try {
        const res = await fetch(url, options);
        const text = await res.text();
        let json;
        try { json = JSON.parse(text); } catch { json = null; }
        return { ok: res.ok, status: res.status, url, json, raw: text };
      } catch (e) {
        lastErr = { url, error: e };
      }
    }

    const msg = lastErr?.error?.message || String(lastErr?.error || "unknown error");
    throw new Error(`모든 서버 접속 실패. 마지막 URL=${lastErr?.url} / 에러=${msg}`);
  }

  // =========================
  //  (A) 비밀번호 보이기/숨기기 토글
  // =========================
  document.querySelectorAll('.toggle-eye').forEach(icon => {
    icon.addEventListener('click', function () {
      const targetId = this.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const isCurrentlyPassword = input.type === 'password';
      input.type = isCurrentlyPassword ? 'text' : 'password';

      // 이미지 교체
      this.src = isCurrentlyPassword
        ? "../../assets/images/eye_show.png"
        : "../../assets/images/eye_hide.png";
    });
  });

  // 이메일 입력 바뀌면 다시 체크 필요
  uEmail.addEventListener('input', () => {
    isEmailChecked = false;
    emailCheckMsg.textContent = "";
  });

  // =========================
  // ✅ (B) 이메일 중복 체크
  // =========================
  document.getElementById('checkEmailBtn').addEventListener('click', async () => {
    const emailValue = uEmail.value.trim();

    if (uEmail.value.includes("gmail.com")) {
      alert("구글 이메일은 구글로 가입하기 버튼을 눌러주세요");
      Checked = false;
      return;
    }

    if (!emailValue.includes('@')) {
      emailCheckMsg.textContent = "올바른 이메일 형식을 입력하세요.";
      emailCheckMsg.style.color = "red";
      isEmailChecked = false;
      return;
    }

    const path = `/api/common/check-email?uemail=${encodeURIComponent(emailValue)}`;

    try {
      const { ok, status, url, json, raw } = await fetchJsonWithFallback(path, {
        method: "GET",
        headers: { "Accept": "application/json" }
      });

      console.log("✅ check-email URL:", url, "status:", status, "json:", json);

      if (ok && json?.success && json?.data) {
        if (json.data.available === true) {
          emailCheckMsg.textContent = "사용 가능한 이메일입니다.";
          emailCheckMsg.style.color = "#0088FF";
          isEmailChecked = true;
        } else {
          emailCheckMsg.textContent = "이미 사용 중인 이메일입니다.";
          emailCheckMsg.style.color = "red";
          isEmailChecked = false;
        }
      } else {
        emailCheckMsg.textContent = json?.message || `중복 확인 실패 (status ${status})`;
        emailCheckMsg.style.color = "red";
        isEmailChecked = false;
        console.warn("⚠️ 서버 응답 원문:", raw);
      }
    } catch (error) {
      console.error("❌ check-email 실패:", error);
      alert(error.message);
      isEmailChecked = false;
    }
  });


  //  (C) 비밀번호 일치 체크

  const checkPasswordMatch = () => {
    const ok = uPassword.value !== "" && uPassword.value === uPasswordConfirm.value;

    if (pwMatchMsg) {
      pwMatchMsg.textContent = ok ? "비밀번호가 일치합니다." : "비밀번호가 일치하지 않습니다.";
      pwMatchMsg.style.color = ok ? "#0088FF" : "red";
    }
    return ok;
  };

  uPassword.addEventListener('input', checkPasswordMatch);
  uPasswordConfirm.addEventListener('input', checkPasswordMatch);


  //  (D) 회원가입 제출 -> 서버 POST -> 성공 시 main으로 이동

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // --- 기존 유효성 검사 (로직 그대로 유지) ---
    const uNameEl = document.getElementById('uName');
    const uname = (uNameEl?.value || "").trim();
    if (uname.length < 2) return alert("이름은 2자 이상 입력해주세요.");

    const pwRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
    if (!pwRegex.test(uPassword.value)) {
      return alert("비밀번호는 8자 이상의 문자, 숫자, 특수문자 조합이어야 합니다.");
    }

    if (!isEmailChecked) return alert("이메일 중복 체크를 완료해주세요.");
    if (!checkPasswordMatch()) return alert("비밀번호 확인이 일치하지 않습니다.");

    const agree = document.getElementById('agreeTerms');
    if (agree && !agree.checked) return alert("약관에 동의해주세요.");
    // ------------------------------------------

    // [추가] 1. 질문 모달 띄우기
    const signupConfirmModal = new bootstrap.Modal(document.getElementById('signupConfirmModal'));
    signupConfirmModal.show();

    // [추가] 2. 모달 내 '네' 버튼 클릭 시 기존 Fetch 로직 실행
    document.getElementById('btnConfirmSignup').onclick = async () => {
      signupConfirmModal.hide();

      const userData = {
        uemail: uEmail.value.trim(),
        uname,
        upassword: uPassword.value
      };

      try {
        const { ok, status, json, raw, url } = await fetchJsonWithFallback("/api/common/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(userData)
        });

        console.log("✅ signup URL:", url, "status:", status, "json:", json);

        if (ok && json?.success) {
          // [수정] 성공 시 alert 대신 성공 모달 실행
          const signupSuccessModal = new bootstrap.Modal(document.getElementById('signupSuccessModal'));
          signupSuccessModal.show();

          // [추가] 성공 모달 닫힐 때 인덱스로 이동
          document.getElementById('signupSuccessModal').addEventListener('hidden.bs.modal', () => {
            window.location.href = "/index.html";
          });
        } else {
          alert(json?.message || "회원가입에 실패했습니다.");
          console.warn("⚠️ 서버 응답 원문:", raw);
        }
      } catch (error) {
        console.error("❌ signup 실패:", error);
        alert(error.message);
      }
    };
  });
});


