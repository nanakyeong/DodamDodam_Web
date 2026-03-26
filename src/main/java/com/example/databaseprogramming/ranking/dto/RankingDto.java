package com.example.databaseprogramming.ranking.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RankingDto {
    private Long userId;
    private String nickname;
    private int level;
    private int score;
    private String scoreLabel;
    private int rank;
    private boolean isMe;
    private String profileImageUrl;
}