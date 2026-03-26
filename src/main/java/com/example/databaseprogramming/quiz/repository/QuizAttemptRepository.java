package com.example.databaseprogramming.quiz.repository;

import com.example.databaseprogramming.quiz.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {

    // 특정 유저가 퀴즈를 푼 전체 횟수 조회
    int countByUserId(Long userId);

    // 특정 유저가 정답을 맞춘 횟수 조회
    int countByUserIdAndIsCorrectTrue(Long userId);

    void deleteByUserId(Long userId);

}