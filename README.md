# 도담도담 (Dodamdodam) 📚

> 독서 기록과 퀴즈를 함께하는 독서 커뮤니티 웹 애플리케이션

---

## 프로젝트 소개

**도담도담**은 사용자가 읽은 책을 캘린더에 기록하고, 책 내용을 바탕으로 퀴즈를 출제 및 풀이하며, 다른 사용자와 독서 활동을 경쟁할 수 있는 커뮤니티 플랫폼입니다.

데이터베이스 프로그래밍 수업 프로젝트로 개발하였으며, Spring Boot 기반의 풀스택 웹 애플리케이션입니다.

---

## 주요 기능

### 회원 관리
- 회원가입 / 로그인 / 로그아웃
- 프로필 이미지 업로드
- 주간 독서 목표 설정

### 독서 기록
- 캘린더 기반 날짜별 독서 기록 CRUD
- **네이버 도서 검색 API** 연동으로 책 정보 자동 입력
- 독서 상태 관리 (읽는 중 / 완독)
- 별점, 메모, 책 표지 이미지 저장
- 월별 독서 현황 및 대시보드 통계

### 독서 퀴즈
- 책 기반 4지선다 퀴즈 생성
- 퀴즈 풀이 및 정답/해설 확인
- 페이지네이션 목록 조회
- 개인 퀴즈 풀이 통계

### 랭킹 시스템
- **독서 랭킹**: 완독 도서 수 기준
- **퀴즈 랭킹**: 정답 수 × 10점 + 받은 좋아요 × 5점
- 완독 도서 3권당 레벨 1 상승
- 내 순위 하이라이트 표시

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| **Backend** | Java 17, Spring Boot 3.5.7 |
| **Security** | Spring Security, BCrypt |
| **ORM** | Spring Data JPA, Hibernate |
| **Database** | MySQL 8 |
| **Frontend** | Thymeleaf, HTML/CSS, Vanilla JS |
| **Build** | Gradle |
| **External API** | 네이버 도서 검색 API |

---

## 프로젝트 구조

```
src/main/java/com/example/databaseprogramming/
├── login/               # 회원 관리 (인증/인가)
│   ├── controller/      # AuthController, UserController, FileController
│   ├── entity/          # User
│   ├── dto/
│   ├── repository/
│   └── service/
├── reading/             # 독서 기록
│   ├── controller/      # ReadingController, BookSearchController
│   ├── entity/          # ReadingRecord
│   ├── dto/             # ReadingRecordDto, BookSearchDto, DashboardStatsDto
│   ├── repository/
│   └── service/         # ReadingService, BookSearchService
├── quiz/                # 독서 퀴즈
│   ├── controller/      # QuizController, CommentController
│   ├── entity/          # Quiz, Comment, QuizAttempt, QuizLike
│   ├── dto/
│   ├── repository/
│   └── service/
├── ranking/             # 랭킹
│   ├── controller/
│   ├── dto/
│   └── service/
├── SecurityConfig.java
└── WebMvcConfig.java
```

---

## 데이터베이스 ERD

주요 테이블:

- `users` — 회원 정보 (id, name, email, password, nickname, profile_image_url, weekly_goal)
- `reading_records` — 독서 기록 (user_id, title, author, pages, status, rating, memo, reading_date, cover_url)
- `quizzes` — 퀴즈 (creator_id, book_title, question, option_a~d, correct_answer, difficulty, explanation)
- `quiz_attempts` — 퀴즈 풀이 기록 (user_id, quiz_id, is_correct)
- `quiz_likes` — 퀴즈 좋아요 (user_id, quiz_id)
- `comments` — 퀴즈 댓글 (user_id, quiz_id, content)

---

## 실행 방법

### 1. 사전 요구사항
- Java 17+
- MySQL 8+
- 네이버 개발자 센터 API 키 ([발급 링크](https://developers.naver.com/apps/#/list))

### 2. 데이터베이스 설정
```sql
CREATE DATABASE reading_community CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. 환경 설정
```bash
# application-example.properties를 복사해 application.properties 생성
cp src/main/resources/application-example.properties src/main/resources/application.properties
```
`application.properties`에서 DB 접속 정보와 네이버 API 키를 입력합니다.

### 4. 실행
```bash
./gradlew bootRun
```

브라우저에서 `http://localhost:8080` 접속

---

## API 엔드포인트

| Method | URL | 설명 |
|--------|-----|------|
| POST | `/api/auth/register` | 회원가입 |
| POST | `/api/auth/login` | 로그인 |
| GET | `/api/reading/calendar` | 월별 캘린더 데이터 |
| POST | `/api/reading` | 독서 기록 저장 |
| PUT | `/api/reading` | 독서 기록 수정 |
| DELETE | `/api/reading` | 독서 기록 삭제 |
| GET | `/api/reading/stats` | 대시보드 통계 |
| GET | `/api/books/search` | 네이버 도서 검색 |
| GET | `/api/quiz` | 퀴즈 목록 조회 |
| POST | `/api/quiz` | 퀴즈 생성 |
| POST | `/api/quiz/solve` | 퀴즈 풀기 |
| GET | `/api/ranking` | 랭킹 조회 |

---

## 트러블슈팅 / 구현 포인트

- **캘린더 기반 독서 기록**: `(user_id, reading_date)` 복합 조건으로 날짜별 단일 레코드 관리
- **랭킹 점수 산정**: 완독 수 + 퀴즈 정답 수 + 받은 좋아요로 복합 점수 계산 후 정렬
- **네이버 API 연동**: `RestTemplate`으로 외부 API 호출, `@Value`로 키 주입
- **파일 업로드**: 프로필 이미지를 서버 로컬 경로(`/uploads`)에 저장 후 정적 자원으로 서빙

---

## 개발 환경

- IDE: IntelliJ IDEA
- OS: macOS
- Java: 17
- Spring Boot: 3.5.7
