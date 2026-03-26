document.addEventListener('DOMContentLoaded', function() {
    const readingModal = document.getElementById('readingModal');
    const searchModal = document.getElementById('searchModal');

    const inputTitle = document.getElementById('inputTitle');
    const inputAuthor = document.getElementById('inputAuthor');
    const inputPages = document.getElementById('inputPages');
    const inputStatus = document.getElementById('inputStatus');
    const inputMemo = readingModal.querySelector('.form-textarea');
    const inputCoverUrl = document.getElementById('inputCoverUrl');
    const coverPreview = document.getElementById('coverPreview');
    const previewImg = document.getElementById('previewImg');
    const modalDateValue = document.getElementById('modalDateValue');
    const modalFooter = readingModal.querySelector('.modal-footer');

    const btnOpenSearch = document.getElementById('btnOpenSearch');
    const btnSearchAction = document.getElementById('btnSearchAction');
    const searchQuery = document.getElementById('searchQuery');
    const searchResultList = document.getElementById('searchResultList');

    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target);
        }
    });

    const btnCancel = readingModal.querySelector('.btn-cancel');
    if (btnCancel) {
        btnCancel.addEventListener('click', () => closeModal(readingModal));
    }

    const ratingContainer = readingModal.querySelector('.rating-stars');
    if (ratingContainer) {
        ratingContainer.addEventListener('click', function(e) {
            if (e.target.classList.contains('star')) {
                const rating = e.target.dataset.rating;
                this.dataset.selectedValue = rating;
                updateStars(this, rating);
            }
        });
    }

    function updateStars(container, rating) {
        const stars = container.querySelectorAll('.star');
        stars.forEach((s, index) => {
            if (index < rating) {
                s.textContent = '★';
                s.classList.add('active');
            } else {
                s.textContent = '☆';
                s.classList.remove('active');
            }
        });
    }

    const charCount = readingModal.querySelector('.char-count');
    if (inputMemo && charCount) {
        inputMemo.addEventListener('input', function() {
            charCount.textContent = `${this.value.length}/500`;
        });
    }

    window.openReadingModal = async function(year, month, day) {
        const userJson = localStorage.getItem('user');
        if (!userJson) {
            Swal.fire('알림', '로그인이 필요합니다.', 'warning');
            return;
        }
        const user = JSON.parse(userJson);
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        if (modalDateValue) {
            modalDateValue.innerText = `${year}년 ${month}월 ${day}일`;
        }

        resetForm();

        try {
            const res = await fetch(`http://140.245.76.252:8080/api/reading/detail?userId=${user.id}&date=${dateStr}`);
            const result = await res.json();

            if (result.success && result.data) {
                fillForm(result.data);
                setupButtons('edit', dateStr);
            } else {
                setupButtons('new', dateStr);
            }

            readingModal.classList.add('active');

        } catch (e) {
            console.error(e);
            setupButtons('new', dateStr);
            readingModal.classList.add('active');
        }
    };

    function resetForm() {
        inputTitle.value = '';
        inputAuthor.value = '';
        inputPages.value = '';
        inputStatus.value = '읽는 중';
        inputMemo.value = '';
        inputCoverUrl.value = '';

        if (coverPreview) coverPreview.style.display = 'none';
        if (previewImg) previewImg.src = '';

        if(ratingContainer) {
            ratingContainer.dataset.selectedValue = 0;
            updateStars(ratingContainer, 0);
        }
        if(charCount) charCount.textContent = '0/500';
    }

    function fillForm(data) {
        inputTitle.value = data.title;
        inputAuthor.value = data.author;
        inputPages.value = data.pages;
        inputStatus.value = data.status;
        inputMemo.value = data.memo;
        inputCoverUrl.value = data.coverUrl || '';

        if (data.coverUrl) {
            if(previewImg) previewImg.src = data.coverUrl;
            if(coverPreview) coverPreview.style.display = 'block';
        } else {
            if(coverPreview) coverPreview.style.display = 'none';
        }

        if(ratingContainer) {
            ratingContainer.dataset.selectedValue = data.rating;
            updateStars(ratingContainer, data.rating);
        }
    }

    function setupButtons(mode, dateStr) {
        modalFooter.innerHTML = '<button class="btn-cancel">취소</button>';

        modalFooter.querySelector('.btn-cancel').addEventListener('click', () => closeModal(readingModal));

        if (mode === 'edit') {
            const btnDelete = document.createElement('button');
            btnDelete.textContent = '삭제';
            btnDelete.className = 'btn-delete';
            btnDelete.style.cssText = 'margin-right:10px; background-color:#ff6b6b; color:white; border:none; padding:0.75rem 1.5rem; border-radius:5px; cursor:pointer;';

            const btnUpdate = document.createElement('button');
            btnUpdate.textContent = '수정하기';
            btnUpdate.className = 'btn-submit';

            modalFooter.appendChild(btnDelete);
            modalFooter.appendChild(btnUpdate);

            btnDelete.addEventListener('click', () => handleDelete(dateStr));
            btnUpdate.addEventListener('click', () => handleSaveOrUpdate('PUT', dateStr));
        } else {
            const btnSave = document.createElement('button');
            btnSave.textContent = '저장하기';
            btnSave.className = 'btn-submit';
            modalFooter.appendChild(btnSave);

            btnSave.addEventListener('click', () => handleSaveOrUpdate('POST', dateStr));
        }
    }

    async function handleSaveOrUpdate(method, dateStr) {
        const user = JSON.parse(localStorage.getItem('user'));
        const title = inputTitle.value;

        if (!title) return Swal.fire('알림', '책 제목을 입력하세요.', 'warning');

        const rating = ratingContainer ? parseInt(ratingContainer.dataset.selectedValue || 0) : 0;

        const body = {
            userId: user.id,
            title: title,
            author: inputAuthor.value,
            pages: inputPages.value,
            status: inputStatus.value,
            rating: rating,
            memo: inputMemo.value,
            coverUrl: inputCoverUrl.value,
            readingDate: dateStr
        };

        try {
            const response = await fetch('http://140.245.76.252:8080/api/reading', {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await response.json();

            if (data.success) {
                await Swal.fire({
                    icon: 'success',
                    title: '완료',
                    text: data.message,
                    timer: 1500,
                    showConfirmButton: false
                });
                closeModal(readingModal);
                if(window.refreshCalendar) window.refreshCalendar();
            } else {
                Swal.fire('실패', data.message, 'error');
            }
        } catch (e) {
            console.error(e);
            Swal.fire('오류', '저장 중 오류가 발생했습니다.', 'error');
        }
    }

    async function handleDelete(dateStr) {
        const result = await Swal.fire({
            title: '삭제하시겠습니까?',
            text: "삭제된 기록은 복구할 수 없습니다.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#ccc',
            confirmButtonText: '삭제',
            cancelButtonText: '취소'
        });

        if (result.isConfirmed) {
            const user = JSON.parse(localStorage.getItem('user'));
            try {
                const response = await fetch(`http://140.245.76.252:8080/api/reading?userId=${user.id}&date=${dateStr}`, {
                    method: 'DELETE'
                });
                const data = await response.json();

                if (data.success) {
                    await Swal.fire('삭제 완료', '기록이 삭제되었습니다.', 'success');
                    closeModal(readingModal);
                    if(window.refreshCalendar) window.refreshCalendar();
                } else {
                    Swal.fire('실패', data.message, 'error');
                }
            } catch (e) {
                console.error(e);
                Swal.fire('오류', '삭제 중 오류가 발생했습니다.', 'error');
            }
        }
    }

    if (btnOpenSearch) {
        btnOpenSearch.addEventListener('click', () => {
            searchModal.classList.add('active');
            searchQuery.value = '';
            searchResultList.innerHTML = '<p style="text-align:center; color:#999;">검색어를 입력하세요.</p>';
        });
    }

    if (btnSearchAction) {
        btnSearchAction.addEventListener('click', performSearch);
        searchQuery.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }

    async function performSearch() {
        const query = searchQuery.value.trim();
        if (!query) return Swal.fire('알림', '검색어를 입력해주세요.', 'info');

        searchResultList.innerHTML = '<p style="text-align:center;">검색 중...</p>';

        try {
            const res = await fetch(`http://140.245.76.252:8080/api/search/books?query=${encodeURIComponent(query)}`);
            const books = await res.json();

            if (!books || books.length === 0) {
                searchResultList.innerHTML = '<p style="text-align:center;">결과가 없습니다.</p>';
                return;
            }

            searchResultList.innerHTML = '';
            books.forEach(book => {
                const div = document.createElement('div');
                div.className = 'search-result-item';
                div.innerHTML = `
                    <img src="${book.coverUrl || ''}" style="width:50px;height:75px;background:#eee;object-fit:cover;">
                    <div>
                        <h4 style="margin:0 0 5px 0;">${book.title}</h4>
                        <p style="margin:0;font-size:0.85rem;color:#666;">${book.author}</p>
                    </div>
                `;
                div.addEventListener('click', () => selectBook(book));
                searchResultList.appendChild(div);
            });
        } catch (e) {
            searchResultList.innerHTML = '<p style="text-align:center;color:red;">오류 발생</p>';
        }
    }

    function selectBook(book) {
        inputTitle.value = book.title;
        inputAuthor.value = book.author;
        inputCoverUrl.value = book.coverUrl;

        if (book.coverUrl) {
            previewImg.src = book.coverUrl;
            coverPreview.style.display = 'block';
        }

        closeModal(searchModal);
    }

    function closeModal(modal) {
        if (modal) modal.classList.remove('active');
    }
});