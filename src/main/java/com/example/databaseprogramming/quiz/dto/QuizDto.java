package com.example.databaseprogramming.quiz.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class QuizDto {
    private Long id;
    private Long creatorId;
    private String creatorName;

    private String bookTitle;
    private String bookAuthor;
    private String question;

    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;

    private String correctAnswer;
    private String difficulty;
    private String explanation;

    private LocalDateTime createdAt;
}