package com.example.databaseprogramming.reading.service;

import com.example.databaseprogramming.login.entity.User;
import com.example.databaseprogramming.login.repository.UserRepository;
import com.example.databaseprogramming.quiz.repository.QuizAttemptRepository;
import com.example.databaseprogramming.ranking.dto.RankingDto;
import com.example.databaseprogramming.ranking.service.RankingService;
import com.example.databaseprogramming.reading.dto.DashboardStatsDto;
import com.example.databaseprogramming.reading.dto.ReadingRecordDto;
import com.example.databaseprogramming.reading.entity.ReadingRecord;
import com.example.databaseprogramming.reading.repository.ReadingRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReadingService {

    private final ReadingRecordRepository readingRecordRepository;
    private final UserRepository userRepository;

    // [추가] 퀴즈 정답률 계산을 위한 리포지토리
    private final QuizAttemptRepository quizAttemptRepository;

    // [추가] 랭킹 계산 로직 재사용을 위한 서비스
    private final RankingService rankingService;

    // 저장 (중복 방지 로직 포함)
    @Transactional
    public void saveRecord(ReadingRecordDto dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Optional<ReadingRecord> existingRecord = readingRecordRepository.findByUserIdAndReadingDate(dto.getUserId(), dto.getReadingDate());

        if (existingRecord.isPresent()) {
            ReadingRecord record = existingRecord.get();
            record.setTitle(dto.getTitle());
            record.setAuthor(dto.getAuthor());
            record.setPages(dto.getPages());
            record.setStatus(dto.getStatus());
            record.setRating(dto.getRating());
            record.setMemo(dto.getMemo());
            record.setCoverUrl(dto.getCoverUrl());
        } else {
            ReadingRecord record = ReadingRecord.builder()
                    .user(user)
                    .title(dto.getTitle())
                    .author(dto.getAuthor())
                    .pages(dto.getPages())
                    .status(dto.getStatus())
                    .rating(dto.getRating())
                    .memo(dto.getMemo())
                    .readingDate(dto.getReadingDate())
                    .coverUrl(dto.getCoverUrl())
                    .build();
            readingRecordRepository.save(record);
        }
    }

    // 상세 조회
    @Transactional(readOnly = true)
    public ReadingRecordDto getRecordByDate(Long userId, LocalDate date) {
        List<ReadingRecord> records = readingRecordRepository.findByUserIdAndReadingDateBetween(userId, date, date);

        if (records.isEmpty()) return null;

        ReadingRecord record = records.get(0);

        return ReadingRecordDto.builder()
                .userId(userId)
                .title(record.getTitle())
                .author(record.getAuthor())
                .pages(record.getPages())
                .status(record.getStatus())
                .rating(record.getRating())
                .memo(record.getMemo())
                .readingDate(record.getReadingDate())
                .coverUrl(record.getCoverUrl())
                .build();
    }

    // 수정
    @Transactional
    public void updateRecord(ReadingRecordDto dto) {
        saveRecord(dto);
    }

    // 삭제
    @Transactional
    public void deleteRecord(Long userId, LocalDate date) {
        ReadingRecord record = readingRecordRepository.findByUserIdAndReadingDate(userId, date)
                .orElseThrow(() -> new IllegalArgumentException("Record not found"));

        readingRecordRepository.delete(record);
    }

    // 캘린더 데이터 조회
    @Transactional(readOnly = true)
    public Map<String, String> getMonthlyCalendarData(Long userId, int year, int month) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        List<ReadingRecord> records = readingRecordRepository.findByUserIdAndReadingDateBetween(userId, startDate, endDate);
        Map<String, String> calendarData = new HashMap<>();

        for (ReadingRecord record : records) {
            String dateKey = record.getReadingDate().toString();
            calendarData.put(dateKey, mapStatusToClass(record.getStatus()));
        }
        return calendarData;
    }

    private String mapStatusToClass(String status) {
        if (status == null) return "reading-light";
        switch (status) {
            case "완독": return "reading-complete";
            case "읽는 중": return "reading-medium";
            default: return "reading-light";
        }
    }

    // 대시보드 통계 조회 (여기에 퀴즈와 랭킹 로직 추가됨)
    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        LocalDate today = LocalDate.now();

        // 1. 이번 달 독서량
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate endOfMonth = today.withDayOfMonth(today.lengthOfMonth());
        List<ReadingRecord> monthRecords = readingRecordRepository.findByUserIdAndReadingDateBetween(userId, startOfMonth, endOfMonth);
        long monthlyCount = monthRecords.stream()
                .map(ReadingRecord::getReadingDate)
                .distinct()
                .count();

        // 2. 연속 독서일
        List<LocalDate> dates = readingRecordRepository.findDistinctReadingDates(userId);
        int consecutiveDays = calculateConsecutiveDays(dates, today);

        // 3. 주간 목표 달성 현황
        LocalDate startOfWeek = today.minusDays(today.getDayOfWeek().getValue() - 1);
        LocalDate endOfWeek = startOfWeek.plusDays(6);
        List<ReadingRecord> weekRecords = readingRecordRepository.findByUserIdAndReadingDateBetween(userId, startOfWeek, endOfWeek);
        long weeklyCount = weekRecords.stream()
                .map(ReadingRecord::getReadingDate)
                .distinct()
                .count();

        // 4. 최근 기록
        List<ReadingRecord> recentEntities = readingRecordRepository.findTop3ByUserIdOrderByReadingDateDesc(userId);
        List<ReadingRecordDto> recentDtos = recentEntities.stream()
                .map(r -> ReadingRecordDto.builder()
                        .title(r.getTitle())
                        .author(r.getAuthor())
                        .pages(r.getPages())
                        .status(r.getStatus())
                        .readingDate(r.getReadingDate())
                        .build())
                .collect(Collectors.toList());

        // [추가 1] 퀴즈 정답률 계산
        int totalAttempts = quizAttemptRepository.countByUserId(userId);
        int correctAttempts = quizAttemptRepository.countByUserIdAndIsCorrectTrue(userId);
        int quizAccuracy = totalAttempts == 0 ? 0 : (int)((double)correctAttempts / totalAttempts * 100);

        // [추가 2] 전체 랭킹 조회 (RankingService 재사용)
        List<RankingDto> rankings = rankingService.getRanking("reading", userId);
        int myRank = rankings.stream()
                .filter(RankingDto::isMe)
                .findFirst()
                .map(RankingDto::getRank)
                .orElse(0); // 순위에 없으면 0

        return DashboardStatsDto.builder()
                .monthlyCount((int) monthlyCount)
                .consecutiveDays(consecutiveDays)
                .weeklyGoalAchieved((int) weeklyCount)
                .weeklyGoalTarget(user.getWeeklyGoal() == 0 ? 5 : user.getWeeklyGoal())
                .recentRecords(recentDtos)
                .quizAccuracy(quizAccuracy) // 계산된 정답률
                .totalRanking(myRank)       // 계산된 순위
                .build();
    }

    @Transactional
    public void updateWeeklyGoal(Long userId, int goal) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setWeeklyGoal(goal);
    }

    private int calculateConsecutiveDays(List<LocalDate> sortedDates, LocalDate today) {
        if (sortedDates.isEmpty()) return 0;

        int count = 0;
        LocalDate checkDate = today;

        if (!sortedDates.contains(today)) {
            checkDate = today.minusDays(1);
        }

        for (LocalDate date : sortedDates) {
            if (date.equals(checkDate)) {
                count++;
                checkDate = checkDate.minusDays(1);
            } else if (date.isBefore(checkDate)) {
                break;
            }
        }
        return count;
    }
}