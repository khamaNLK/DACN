package com.dacn.techstore.service;

import com.dacn.techstore.dto.AuthDTO;
import com.dacn.techstore.model.User;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired
    private DataStore dataStore;

    private static final String SECRET_KEY = "TechStore-SecretKey-For-HmacSha256-JwtToken-Dacn2026";

    public AuthDTO.AuthResponse login(AuthDTO.LoginRequest req) {
        if (req.getUsername() == null || req.getPassword() == null) {
            return new AuthDTO.AuthResponse(false, null, null, "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu");
        }

        for (User u : dataStore.getUsers().values()) {
            if ((u.getUsername().equalsIgnoreCase(req.getUsername()) || u.getEmail().equalsIgnoreCase(req.getUsername()))
                    && u.getPassword().equals(req.getPassword())) {
                String token = createJwtToken(u);
                return new AuthDTO.AuthResponse(true, token, u, "Đăng nhập thành công! Chào mừng " + u.getFullName());
            }
        }
        return new AuthDTO.AuthResponse(false, null, null, "Sai tên đăng nhập hoặc mật khẩu. Vui lòng thử lại!");
    }

    public AuthDTO.AuthResponse register(AuthDTO.RegisterRequest req) {
        if (req.getUsername() == null || req.getPassword() == null || req.getFullName() == null) {
            return new AuthDTO.AuthResponse(false, null, null, "Vui lòng điền các trường bắt buộc!");
        }

        for (User u : dataStore.getUsers().values()) {
            if (u.getUsername().equalsIgnoreCase(req.getUsername())) {
                return new AuthDTO.AuthResponse(false, null, null, "Tên tài khoản đã tồn tại trên hệ thống!");
            }
            if (req.getEmail() != null && req.getEmail().equalsIgnoreCase(u.getEmail())) {
                return new AuthDTO.AuthResponse(false, null, null, "Email này đã được đăng ký tài khoản!");
            }
        }

        String id = "USR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String role = (req.getRole() != null && !req.getRole().isEmpty()) ? req.getRole() : "ROLE_CUSTOMER";
        User newUser = new User(id, req.getUsername(), req.getPassword(), req.getFullName(),
                req.getEmail(), req.getPhone(), "Việt Nam", role,
                "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120");

        dataStore.getUsers().put(id, newUser);
        String token = createJwtToken(newUser);
        return new AuthDTO.AuthResponse(true, token, newUser, "Đăng ký tài khoản thành công!");
    }

    public AuthDTO.AuthResponse oauthGoogleSimulate(String email, String name) {
        for (User u : dataStore.getUsers().values()) {
            if (u.getEmail().equalsIgnoreCase(email)) {
                String token = createJwtToken(u);
                return new AuthDTO.AuthResponse(true, token, u, "Đăng nhập bằng tài khoản Google thành công!");
            }
        }
        // Auto create user
        String id = "USR-G-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String username = email.split("@")[0];
        User gUser = new User(id, username, "OAUTH_LOGIN", name, email, "0900000000",
                "Việt Nam", "ROLE_CUSTOMER", "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120");
        dataStore.getUsers().put(id, gUser);
        String token = createJwtToken(gUser);
        return new AuthDTO.AuthResponse(true, token, gUser, "Đăng nhập Google và khởi tạo tài khoản thành công!");
    }

    public AuthDTO.AuthResponse switchRoleDemo(String roleName) {
        for (User u : dataStore.getUsers().values()) {
            if (u.getRole().equalsIgnoreCase(roleName)) {
                String token = createJwtToken(u);
                return new AuthDTO.AuthResponse(true, token, u, "Đã đăng nhập tài khoản phân quyền: " + u.getFullName());
            }
        }
        return new AuthDTO.AuthResponse(false, null, null, "Không tìm thấy tài khoản với vai trò: " + roleName);
    }

    public AuthDTO.AuthResponse updateProfile(String userId, Map<String, String> body) {
        User u = dataStore.getUsers().get(userId);
        if (u == null) {
            return new AuthDTO.AuthResponse(false, null, null, "Không tìm thấy hồ sơ người dùng!");
        }
        if (body.get("fullName") != null && !body.get("fullName").trim().isEmpty()) {
            u.setFullName(body.get("fullName").trim());
        }
        if (body.get("email") != null && !body.get("email").trim().isEmpty()) {
            u.setEmail(body.get("email").trim());
        }
        if (body.get("phone") != null && !body.get("phone").trim().isEmpty()) {
            u.setPhone(body.get("phone").trim());
        }
        if (body.get("address") != null && !body.get("address").trim().isEmpty()) {
            u.setAddress(body.get("address").trim());
        }
        if (body.get("newPassword") != null && !body.get("newPassword").trim().isEmpty()) {
            u.setPassword(body.get("newPassword").trim());
        }
        String token = createJwtToken(u);
        return new AuthDTO.AuthResponse(true, token, u, "Cập nhật thông tin hồ sơ tài khoản thành công!");
    }

    public String createJwtToken(User user) {
        try {
            long now = System.currentTimeMillis();
            long exp = now + 86400000L * 7; // 7 days
            String header = Base64.getUrlEncoder().withoutPadding().encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
            String payloadJson = String.format("{\"sub\":\"%s\",\"name\":\"%s\",\"role\":\"%s\",\"iat\":%d,\"exp\":%d}",
                    user.getId(), user.getUsername(), user.getRole(), now / 1000, exp / 1000);
            String payload = Base64.getUrlEncoder().withoutPadding().encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));
            String signature = signHmacSha256(header + "." + payload, SECRET_KEY);
            return header + "." + payload + "." + signature;
        } catch (Exception e) {
            return "TOKEN-" + user.getId() + "-" + System.currentTimeMillis();
        }
    }

    private String signHmacSha256(String data, String key) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        mac.init(secretKeySpec);
        byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(rawHmac);
    }
}
