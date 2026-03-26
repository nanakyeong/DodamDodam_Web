document.addEventListener('DOMContentLoaded', function() {
    const rankingList = document.getElementById('rankingList');
    const myRankCard = document.getElementById('myRankCard');
    const rankingTitle = document.getElementById('rankingTitle');
    const tabs = document.querySelectorAll('.rank-tab');

    let currentType = 'reading';

    loadRanking(currentType);

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            currentType = tab.dataset.type;
            rankingTitle.textContent = currentType === 'reading' ? '독서량 순위' : '퀴즈 포인트 순위';
            loadRanking(currentType);
        });
    });

    async function loadRanking(type) {
        const userJson = localStorage.getItem('user');
        if (!userJson) {
            rankingList.innerHTML = '<p style="text-align:center; padding:20px;">랭킹을 보려면 로그인이 필요합니다.</p>';
            return;
        }
        const user = JSON.parse(userJson);

        try {
            const response = await fetch(`http://140.245.76.252:8080/api/ranking?type=${type}&userId=${user.id}`);
            const data = await response.json();

            renderRankingList(data);
            renderMyRank(data, user.id);

        } catch (error) {
            console.error(error);
            rankingList.innerHTML = '<p style="text-align:center;">데이터를 불러오는 중 오류가 발생했습니다.</p>';
        }
    }

    function renderRankingList(data) {
        rankingList.innerHTML = '';

        if (data.length === 0) {
            rankingList.innerHTML = '<p style="text-align:center; padding:20px;">아직 기록된 순위가 없습니다.</p>';
            return;
        }

        data.forEach(item => {
            let rankBadgeHtml = '';

            if (item.rank === 1) rankBadgeHtml = `<div class="rank-badge gold"><span class="trophy">🏆</span></div>`;
            else if (item.rank === 2) rankBadgeHtml = `<div class="rank-badge silver"><span class="medal">🥈</span></div>`;
            else if (item.rank === 3) rankBadgeHtml = `<div class="rank-badge bronze"><span class="medal">🥉</span></div>`;
            else rankBadgeHtml = `<div class="rank-number">${item.rank}</div>`;

            const myRankClass = item.isMe ? 'my-rank' : '';
            const myBadge = item.isMe ? '<span class="my-badge">나</span>' : '';

            const avatarUrl = item.profileImageUrl ? item.profileImageUrl : `https://i.pravatar.cc/150?u=${item.userId}`;

            const html = `
                <div class="rank-item ${myRankClass} rank-${item.rank}">
                    ${rankBadgeHtml}
                    <div class="user-info">
                        <img src="${avatarUrl}" alt="프로필" class="user-avatar" style="object-fit:cover;">
                        <div>
                            <h4>${item.nickname} ${myBadge}</h4>
                            <p class="user-level">레벨 ${item.level}</p>
                        </div>
                    </div>
                    <div class="rank-score">
                        <span class="score-value">${item.scoreLabel}</span>
                    </div>
                </div>
            `;
            rankingList.innerHTML += html;
        });
    }

    function renderMyRank(data, myUserId) {
        const myData = data.find(item => item.userId === myUserId);

        if (myData) {
            const myAvatarUrl = myData.profileImageUrl ? myData.profileImageUrl : `https://i.pravatar.cc/150?u=${myData.userId}`;

            myRankCard.style.display = 'flex';
            myRankCard.innerHTML = `
                <div class="my-rank-badge">
                    <div class="rank-number">${myData.rank}위</div>
                    <p class="rank-label">현재 순위</p>
                </div>
                <div class="user-profile">
                    <div class="profile-avatar">
                        <img src="${myAvatarUrl}" alt="프로필" style="object-fit:cover;">
                    </div>
                    <div class="profile-info">
                        <h3>${myData.nickname} (나)</h3>
                        <p>레벨 ${myData.level}</p>
                    </div>
                </div>
                <div class="rank-stats">
                    <p>${myData.scoreLabel}</p>
                </div>
            `;
        } else {
            myRankCard.style.display = 'none';
        }
    }
});