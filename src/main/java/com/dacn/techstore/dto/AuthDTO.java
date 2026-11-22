package com.dacn.techstore.dto;

import com.dacn.techstore.model.User;

public class AuthDTO {

    public static class LoginRequest {
        private String username;
        private String password;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class RegisterRequest {
        private String username;
        private String password;
        private String fullName;
        private String email;
        private String phone;
        private String role; // defaults to ROLE_CUSTOMER

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    public static class AuthResponse {
        private boolean success;
        private String token;
        private User user;
        private String message;

        public AuthResponse(boolean success, String token, User user, String message) {
            this.success = success;
            this.token = token;
            this.user = user;
            this.message = message;
        }

        public boolean isSuccess() { return success; }
        public String getToken() { return token; }
        public User getUser() { return user; }
        public String getMessage() { return message; }
    }
}
