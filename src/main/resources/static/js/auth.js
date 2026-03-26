document.addEventListener('DOMContentLoaded', function() {
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const mypageModal = document.getElementById('mypageModal');

    const btnLogin = document.querySelector('.btn-login');
    const btnSignup = document.querySelector('.btn-signup');

    checkLoginStatus();

    function checkLoginStatus() {
        const userJson = localStorage.getItem('user');
        const navButtons = document.querySelector('.nav-buttons');

        if (userJson && navButtons) {
            const user = JSON.parse(userJson);

            navButtons.innerHTML = `
                <span class="user-welcome" style="margin-right: 10px; font-size: 0.95rem;">
                    <strong>${user.nickname}</strong>님
                </span>
                <button class="btn-mypage" style="padding: 0.5rem 1rem; border: 1px solid #667eea; color: #667eea; background: white; cursor: pointer; border-radius: 4px; font-weight: 500;">마이페이지</button>
                <button class="btn-logout" style="margin-left: 5px; padding: 0.5rem 1rem; border: 1px solid #ddd; background: #f5f5f5; cursor: pointer; border-radius: 4px;">로그아웃</button>
            `;

            document.querySelector('.btn-logout').addEventListener('click', logout);

            document.querySelector('.btn-mypage').addEventListener('click', () => {
                const currentUser = JSON.parse(localStorage.getItem('user'));
                if(document.getElementById('editNickname')) document.getElementById('editNickname').value = currentUser.nickname;

                const profileImgUrl = currentUser.profileImageUrl || '';
                if(document.getElementById('editProfileUrl')) document.getElementById('editProfileUrl').value = profileImgUrl;

                const profilePreview = document.getElementById('profilePreview');
                const dropText = document.getElementById('dropText');

                if (profileImgUrl && profilePreview) {
                    profilePreview.src = profileImgUrl;
                    profilePreview.style.display = 'block';
                    if(dropText) dropText.style.display = 'none';
                } else if(profilePreview) {
                    profilePreview.style.display = 'none';
                    if(dropText) dropText.style.display = 'block';
                }

                document.getElementById('editNewPassword').value = '';
                document.getElementById('editCurrentPassword').value = '';

                switchTab('profile');
                openModal(mypageModal);
            });

        } else {
            if (btnLogin) btnLogin.addEventListener('click', () => openModal(loginModal));
            if (btnSignup) btnSignup.addEventListener('click', () => openModal(signupModal));
        }
    }

    function logout() {
        Swal.fire({
            title: '로그아웃',
            text: "정말 로그아웃 하시겠습니까?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#667eea',
            cancelButtonColor: '#d33',
            confirmButtonText: '로그아웃',
            cancelButtonText: '취소'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem('user');
                Swal.fire('로그아웃 완료', '안녕히 가세요!', 'success').then(() => {
                    location.href = 'index.html';
                });
            }
        });
    }

    const tabLinks = document.querySelectorAll('.mypage-tabs .tab-link');
    tabLinks.forEach(link => {
        link.addEventListener('click', function() {
            const tabName = this.dataset.tab;
            switchTab(tabName);
        });
    });

    function switchTab(tabName) {
        document.querySelectorAll('.mypage-tabs .tab-link').forEach(t => {
            if(t.dataset.tab === tabName) t.classList.add('active');
            else t.classList.remove('active');
        });

        document.getElementById('tab-profile').style.display = tabName === 'profile' ? 'block' : 'none';
        document.getElementById('tab-withdraw').style.display = tabName === 'withdraw' ? 'block' : 'none';
    }

    const btnUpdateProfile = document.getElementById('btnUpdateProfile');
    if (btnUpdateProfile) {
        btnUpdateProfile.addEventListener('click', async () => {
            const user = JSON.parse(localStorage.getItem('user'));
            const nickname = document.getElementById('editNickname').value;
            const profileImageUrl = document.getElementById('editProfileUrl').value;
            const newPassword = document.getElementById('editNewPassword').value;
            const currentPassword = document.getElementById('editCurrentPassword').value;

            if (!currentPassword) {
                Swal.fire('알림', '본인 확인을 위해 현재 비밀번호를 입력해주세요.', 'warning');
                return;
            }

            try {
                const res = await fetch('http://140.245.76.252:8080/api/users/profile', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: user.id,
                        nickname,
                        profileImageUrl,
                        newPassword,
                        currentPassword
                    })
                });
                const data = await res.json();

                if (data.success) {
                    Swal.fire('성공', data.message, 'success').then(() => {
                        localStorage.removeItem('user');
                        location.href = 'index.html';
                    });
                } else {
                    Swal.fire('실패', data.message, 'error');
                }
            } catch (e) {
                console.error(e);
                Swal.fire('오류', '수정 중 오류가 발생했습니다.', 'error');
            }
        });
    }

    const btnWithdraw = document.getElementById('btnWithdraw');
    if (btnWithdraw) {
        btnWithdraw.addEventListener('click', async () => {
            Swal.fire({
                title: '정말 탈퇴하시겠습니까?',
                text: "이 작업은 되돌릴 수 없습니다.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#ccc',
                confirmButtonText: '탈퇴하기',
                cancelButtonText: '취소'
            }).then(async (result) => {
                if (result.isConfirmed) {
                    const user = JSON.parse(localStorage.getItem('user'));
                    const password = document.getElementById('withdrawPassword').value;

                    if (!password) {
                        Swal.fire('알림', '탈퇴 확인을 위해 비밀번호를 입력해주세요.', 'warning');
                        return;
                    }

                    try {
                        const res = await fetch(`http://140.245.76.252:8080/api/users/withdraw?userId=${user.id}&password=${encodeURIComponent(password)}`, {
                            method: 'DELETE'
                        });
                        const data = await res.json();

                        if (data.success) {
                            Swal.fire('탈퇴 완료', data.message, 'success').then(() => {
                                localStorage.removeItem('user');
                                location.href = 'index.html';
                            });
                        } else {
                            Swal.fire('실패', data.message, 'error');
                        }
                    } catch (e) {
                        console.error(e);
                        Swal.fire('오류', '오류가 발생했습니다.', 'error');
                    }
                }
            });
        });
    }

    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            closeModal(loginModal);
            closeModal(signupModal);
            closeModal(mypageModal);
        });
    });

    window.addEventListener('click', function(e) {
        if (e.target === loginModal) closeModal(loginModal);
        if (e.target === signupModal) closeModal(signupModal);
        if (e.target === mypageModal) closeModal(mypageModal);
    });

    const showSignupFromLogin = document.getElementById('showSignupFromLogin');
    const showLoginFromSignup = document.getElementById('showLoginFromSignup');

    if (showSignupFromLogin) {
        showSignupFromLogin.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal(loginModal);
            openModal(signupModal);
        });
    }

    if (showLoginFromSignup) {
        showLoginFromSignup.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal(signupModal);
            openModal(loginModal);
        });
    }

    const loginFormBtn = loginModal?.querySelector('.btn-submit');
    if (loginFormBtn) {
        loginFormBtn.addEventListener('click', async function() {
            const email = loginModal.querySelector('input[type="email"]').value;
            const password = loginModal.querySelector('input[type="password"]').value;

            try {
                const response = await fetch('http://140.245.76.252:8080/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (data.success) {
                    localStorage.setItem('user', JSON.stringify(data.user));
                    closeModal(loginModal);

                    Swal.fire({
                        icon: 'success',
                        title: '로그인 성공',
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        location.reload();
                    });
                } else {
                    Swal.fire('로그인 실패', data.message, 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                Swal.fire('오류', '로그인 중 오류가 발생했습니다.', 'error');
            }
        });
    }

    const signupFormBtn = signupModal?.querySelector('.btn-submit');
    if (signupFormBtn) {
        signupFormBtn.addEventListener('click', async function() {
            const inputs = signupModal.querySelectorAll('.form-input');
            const name = inputs[0].value;
            const email = inputs[1].value;
            const password = inputs[2].value;
            const passwordConfirm = inputs[3].value;
            const nickname = inputs[4].value;

            if (password !== passwordConfirm) {
                Swal.fire('오류', '비밀번호가 일치하지 않습니다.', 'warning');
                return;
            }

            try {
                const response = await fetch('http://140.245.76.252:8080/api/auth/signup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password, nickname })
                });

                const data = await response.json();

                if (data.success) {
                    Swal.fire('가입 성공', '회원가입이 완료되었습니다. 로그인해주세요.', 'success');
                    closeModal(signupModal);
                    openModal(loginModal);
                } else {
                    Swal.fire('가입 실패', data.message, 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                Swal.fire('오류', '회원가입 중 오류가 발생했습니다.', 'error');
            }
        });
    }

    const dropZone = document.getElementById('dropZone');
    const imageInput = document.getElementById('imageInput');
    const editProfileUrl = document.getElementById('editProfileUrl');
    const profilePreview = document.getElementById('profilePreview');
    const dropText = document.getElementById('dropText');

    if (dropZone && imageInput) {
        dropZone.addEventListener('click', () => imageInput.click());

        imageInput.addEventListener('change', function() {
            if (this.files.length > 0) {
                uploadImage(this.files[0]);
            }
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropZone.style.borderColor = '#667eea';
                dropZone.style.backgroundColor = '#f0f7ff';
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropZone.style.borderColor = '#ccc';
                dropZone.style.backgroundColor = '#fafafa';
            }, false);
        });

        dropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length > 0) {
                uploadImage(files[0]);
            }
        });

        window.addEventListener('paste', (e) => {
            const mypageModal = document.getElementById('mypageModal');
            if (!mypageModal.classList.contains('active')) return;

            if (e.clipboardData && e.clipboardData.items) {
                const items = e.clipboardData.items;
                for (let i = 0; i < items.length; i++) {
                    if (items[i].type.indexOf('image') !== -1) {
                        const file = items[i].getAsFile();
                        uploadImage(file);
                        break;
                    }
                }
            }
        });
    }

    async function uploadImage(file) {
        if (!file.type.startsWith('image/')) {
            Swal.fire('오류', '이미지 파일만 업로드 가능합니다.', 'error');
            return;
        }

        dropText.textContent = '업로드 중...';

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://140.245.76.252:8080/api/files/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const data = await response.json();

                editProfileUrl.value = data.url;

                profilePreview.src = data.url;
                profilePreview.style.display = 'block';
                dropText.style.display = 'none';
            } else {
                Swal.fire('실패', '이미지 업로드에 실패했습니다.', 'error');
                dropText.innerHTML = '이미지를 드래그하거나 클릭<br><span style="font-size: 0.8rem; color: #aaa;">(Ctrl+V 붙여넣기 가능)</span>';
            }
        } catch (e) {
            console.error(e);
            Swal.fire('오류', '업로드 중 오류가 발생했습니다.', 'error');
            dropText.innerHTML = '이미지를 드래그하거나 클릭<br><span style="font-size: 0.8rem; color: #aaa;">(Ctrl+V 붙여넣기 가능)</span>';
        }
    }
});

function openModal(modal) {
    if (modal) modal.classList.add('active');
}

function closeModal(modal) {
    if (modal) modal.classList.remove('active');
}