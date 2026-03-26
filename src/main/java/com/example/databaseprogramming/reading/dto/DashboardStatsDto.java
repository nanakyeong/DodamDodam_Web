package com.example.databaseprogramming.reading.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class DashboardStatsDto {
    private int monthlyCount;
    private int consecutiveDays;
    private int weeklyGoalAchieved;
    private int weeklyGoalTarget;
    private List<ReadingRecordDto> recentRecords;

    private int quizAccuracy;
    private int totalRanking;
}