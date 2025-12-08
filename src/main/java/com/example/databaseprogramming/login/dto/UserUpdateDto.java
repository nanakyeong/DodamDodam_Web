package com.example.databaseprogramming.login.dto;

import lombok.Data;

@Data
public class UserUpdateDto {
    private Long userId;
    private String nickname;
    private String currentPassword;
    private String newPassword;
    private String profileImageUrl;
}