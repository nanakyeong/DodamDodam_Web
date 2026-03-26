document.addEventListener('DOMContentLoaded', function() {
    const currentMonthYear = document.getElementById('currentMonthYear');
    const calendarGrid = document.getElementById('calendarGrid');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const btnStart = document.querySelector('.btn-start');

    // 목표 모달 관련
    const goalModal = document.getElementById('goalModal');
    const btnOpenGoalModal = document.getElementById('btnOpenGoalModal');
    const btnCloseGoalModal = document.getElementById('btnCloseGoalModal');
    const btnSaveGoal = document.getElementById('btnSaveGoal');
    const inputWeeklyGoal = document.getElementById('inputWeeklyGoal');

    let currentDate = new Date();

    // 1. 캘린더 그리기
    async function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        if(currentMonthYear) currentMonthYear.innerText = `${year}년 ${month + 1}월`;

        let calendarData = {};
        const userJson = localStorage.getItem('user');

        if (userJson) {
            const user = JSON.parse(userJson);
            try {
                const response = await fetch(`http://140.245.76.252:8080/api/reading/calendar?userId=${user.id}&year=${year}&month=${month + 1}`);
                if (response.ok) {
                    calendarData = await response.json();
                }
            } catch (e) {
                console.error("캘린더 데이터 로드 실패:", e);
            }
        }

        if(calendarGrid) {
            calendarGrid.innerHTML = `
                <div class="day-header">월</div><div class="day-header">화</div><div class="day-header">수</div>
                <div class="day-header">목</div><div class="day-header">금</div><div class="day-header">토</div><div class="day-header">일</div>
            `;

            const firstDayOfWeek = new Date(year, month, 1).getDay();
            const emptySlots = (firstDayOfWeek + 6) % 7;
            const lastDate = new Date(year, month + 1, 0).getDate();

            for (let i = 0; i < emptySlots; i++) {
                const div = document.createElement('div');
                div.className = 'day empty';
                calendarGrid.appendChild(div);
            }

            for (let day = 1; day <= lastDate; day++) {
                const div = document.createElement('div');
                div.className = 'day';
                div.innerText = day;

                const today = new Date();
                if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
                    div.classList.add('today');
                }

                // 날짜 포맷 (YYYY-MM-DD)
                const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

                if (calendarData[dateKey]) {
                    div.classList.add(calendarData[dateKey]);
                }

                // 클릭 시 modal.js의 함수 호출
                div.addEventListener('click', () => {
                    if (window.openReadingModal) {
                        window.openReadingModal(year, month + 1, day);
                    } else {
                        console.error('modal.js가 로드되지 않았습니다.');
                    }
                });

                calendarGrid.appendChild(div);
            }
        }
    }

    // 2. 외부에서 호출 가능한 새로고침 함수
    window.refreshCalendar = function() {
        renderCalendar();
        loadDashboardStats();
    };

    // 3. 통계 로드
    async function loadDashboardStats() {
        const userJson = localStorage.getItem('user');
        if (!userJson) return;
        const user = JSON.parse(userJson);

        try {
            const response = await fetch(`http://140.245.76.252:8080/api/reading/stats?userId=${user.id}`);
            if (response.ok) {
                const stats = await response.json();

                if(document.getElementById('statMonthly')) document.getElementById('statMonthly').textContent = `${stats.monthlyCount}권`;
                if(document.getElementById('statConsecutive')) document.getElementById('statConsecutive').textContent = `${stats.consecutiveDays}일`;
                if(document.getElementById('statQuiz')) document.getElementById('statQuiz').textContent = `${stats.quizAccuracy}%`;

                const rankEl = document.getElementById('statRank');
                if(rankEl) rankEl.textContent = stats.totalRanking > 0 ? `${stats.totalRanking}위` : "준비중";

                // 목표 위젯 업데이트
                const goalVal = document.getElementById('goalValue');
                if(goalVal) {
                    goalVal.textContent = `${stats.weeklyGoalTarget}권`;
                    if(inputWeeklyGoal) inputWeeklyGoal.value = stats.weeklyGoalTarget;

                    const percent = Math.min(100, Math.round((stats.weeklyGoalAchieved / stats.weeklyGoalTarget) * 100));
                    document.getElementById('goalProgressBar').style.width = `${percent}%`;
                    document.getElementById('goalStatus').textContent = `${stats.weeklyGoalAchieved}/${stats.weeklyGoalTarget}권 (${percent}%)`;
                }

                // 최근 목록 업데이트
                const list = document.getElementById('recentList');
                if(list) {
                    list.innerHTML = '';
                    if(stats.recentRecords.length === 0) {
                        list.innerHTML = '<li style="color:#666;font-size:0.9rem;">기록이 없습니다.</li>';
                    } else {
                        stats.recentRecords.forEach(r => {
                            const li = document.createElement('li');
                            li.className = 'reading-item';
                            const d = new Date(r.readingDate);
                            let badge = r.status === '완독' ? 'complete' : (r.status === '읽기 시작' ? 'start' : 'reading');

                            li.innerHTML = `
                                <div class="book-info">
                                    <h4>${r.title}</h4>
                                    <p>${d.getMonth()+1}월 ${d.getDate()}일 · ${r.pages||0}p</p>
                                </div>
                                <span class="badge ${badge}">${r.status}</span>
                            `;
                            list.appendChild(li);
                        });
                    }
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    // 4. 이벤트 리스너 연결
    if(prevBtn) prevBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    if(nextBtn) nextBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    if(btnStart) btnStart.addEventListener('click', () => {
        const today = new Date();
        if(window.openReadingModal) window.openReadingModal(today.getFullYear(), today.getMonth()+1, today.getDate());
    });

    // 목표 모달
    if(btnOpenGoalModal) btnOpenGoalModal.addEventListener('click', () => goalModal.classList.add('active'));
    if(btnCloseGoalModal) btnCloseGoalModal.addEventListener('click', () => goalModal.classList.remove('active'));

    // 목표 모달 닫기(X) 버튼 추가 연결
    if(goalModal) {
        const closeX = goalModal.querySelector('.modal-close');
        if(closeX) closeX.addEventListener('click', () => goalModal.classList.remove('active'));
    }

    if(btnSaveGoal) {
        btnSaveGoal.addEventListener('click', async () => {
            const userJson = localStorage.getItem('user');
            if(!userJson) return Swal.fire('오류', '로그인 필요', 'warning');

            const user = JSON.parse(userJson);
            const goal = inputWeeklyGoal.value;

            try {
                const res = await fetch(`http://140.245.76.252:8080/api/reading/stats/goal?userId=${user.id}&goal=${goal}`, {method: 'PUT'});
                if(res.ok) {
                    Swal.fire('성공', '목표가 수정되었습니다.', 'success');
                    goalModal.classList.remove('active');
                    loadDashboardStats();
                }
            } catch(e) {
                Swal.fire('오류', '저장 실패', 'error');
            }
        });
    }

    // 초기 실행
    renderCalendar();
    loadDashboardStats();
});