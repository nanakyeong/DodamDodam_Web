package com.example.databaseprogramming.ranking.service;

import com.example.databaseprogramming.login.entity.User;
import com.example.databaseprogramming.login.repository.UserRepository;
import com.example.databaseprogramming.quiz.repository.QuizAttemptRepository;
import com.example.databaseprogramming.quiz.repository.QuizLikeRepository;
import com.example.databaseprogramming.ranking.dto.RankingDto;
import com.example.databaseprogramming.reading.repository.ReadingRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RankingService {

    private final UserRepository userRepository;
    private final ReadingRecordRepository readingRecordRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizLikeRepository quizLikeRepository;

    @Transactional(readOnly = true)
    public List<RankingDto> getRanking(String type, Long currentUserId) {
        List<User> allUsers = userRepository.findAll();
        List<RankingDto> rankingList = new ArrayList<>();

        for (User user : allUsers) {
            int score = 0;
            String label = "";
            int level = 1;

            int bookCount = readingRecordRepository.countByUserIdAndStatus(user.getId(), "완독");
            level = (bookCount / 3) + 1;

            if ("reading".equals(type)) {
                score = bookCount;
                label = score + "권";
            }
            else if ("quiz".equals(type)) {
                int correctAnswers = quizAttemptRepository.countByUserIdAndIsCorrectTrue(user.getId());
                int quizScore = correctAnswers * 10;

                int receivedLikes = quizLikeRepository.countTotalLikesReceivedByCreator(user.getId());
                int likeBonus = receivedLikes * 5;

                score = quizScore + likeBonus;
                label = score + "점";
            }

            rankingList.add(RankingDto.builder()
                    .userId(user.getId())
                    .nickname(user.getNickname())
                    .level(level)
                    .score(score)
                    .scoreLabel(label)
                    .isMe(user.getId().equals(currentUserId))
                    .profileImageUrl(user.getProfileImageUrl())
                    .build());
        }

        rankingList.sort(Comparator.comparingInt(RankingDto::getScore).reversed());

        for (int i = 0; i < rankingList.size(); i++) {
            rankingList.get(i).setRank(i + 1);
        }

        return rankingList;
    }
}