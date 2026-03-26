package com.example.databaseprogramming.reading.entity;

import com.example.databaseprogramming.login.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reading_records")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReadingRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    private String author;

    private Integer pages;

    @Column(nullable = false)
    private String status;

    private Integer rating;

    @Column(length = 500)
    private String memo;

    @Column(nullable = false)
    private LocalDate readingDate;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @Column(length = 1000)
    private String coverUrl;
}