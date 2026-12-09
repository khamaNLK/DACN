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
import java.util.regex.Pattern;

@Service
public class AuthService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private DatabasePersistenceService dbPersistenceService;

    private static final String SECRET_KEY = "TechStore-SecretKey-For-HmacSha256-JwtToken-Dacn2026";
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$");
    private static final Pattern VN_PHONE_PATTERN = Pattern.compile("^0[0-9]{9,10}$");
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[A-Za-z0-9_\\.\\-]{3,32}$");

    private User sanitizeUser(User u) {
        if (u == null) return null;
        return new User(u.getId(), u.getUsername(), null, u.getFullName(),
                u.getEmail(), u.getPhone(), u.getAddress(), u.getRole(), u.getAvatar());
    }

    public AuthDTO.AuthResponse login(AuthDTO.LoginRequest req) {
        if (req.getUsername() == null || req.getUsername().trim().isEmpty()
                || req.getPassword() == null || req.getPassword().isEmpty()) {
            return new AuthDTO.AuthResponse(false, null, null, "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!");
        }

        String loginKey = req.getUsername().trim();
        for (User u : dataStore.getUsers().values()) {
            if ((u.getUsername().equalsIgnoreCase(loginKey) || (u.getEmail() != null && u.getEmail().equalsIgnoreCase(loginKey)))
                    && u.getPassword().equals(req.getPassword())) {
                dbPersistenceService.recordUserLogin(u, "LOGIN", "PASSWORD");
                String token = createJwtToken(u);
                return new AuthDTO.AuthResponse(true, token, sanitizeUser(u), "Đăng nhập thành công! Chào mừng " + u.getFullName());
            }
        }
        return new AuthDTO.AuthResponse(false, null, null, "Sai tên đăng nhập hoặc mật khẩu. Vui lòng thử lại!");
    }

    public AuthDTO.AuthResponse register(AuthDTO.RegisterRequest req) {
        if (req.getUsername() == null || req.getPassword() == null || req.getFullName() == null) {
            return new AuthDTO.AuthResponse(false, null, null, "Vui lòng điền đầy đủ Họ tên, Tên đăng nhập và Mật khẩu!");
        }
        String username = req.getUsername().trim();
        String fullName = req.getFullName().trim();
        String password = req.getPassword();
        String email = req.getEmail() != null ? req.getEmail().trim() : "";
        String phone = req.getPhone() != null ? req.getPhone().trim().replaceAll("[\\s.\\-]", "") : "";

        if (!USERNAME_PATTERN.matcher(username).matches()) {
            return new AuthDTO.AuthResponse(false, null, null, "Tên đăng nhập phải từ 3–32 ký tự, chỉ gồm chữ, số và dấu gạch dưới (_)!");
        }
        if (fullName.length() < 2) {
            return new AuthDTO.AuthResponse(false, null, null, "Họ và tên phải có ít nhất 2 ký tự!");
        }
        if (password.length() < 6) {
            return new AuthDTO.AuthResponse(false, null, null, "Mật khẩu phải có tối thiểu 6 ký tự để đảm bảo an toàn tài khoản!");
        }
        if (!email.isEmpty() && !EMAIL_PATTERN.matcher(email).matches()) {
            return new AuthDTO.AuthResponse(false, null, null, "Địa chỉ Email không đúng định dạng (VD: ten@gmail.com)!");
        }
        if (!phone.isEmpty() && !VN_PHONE_PATTERN.matcher(phone).matches()) {
            return new AuthDTO.AuthResponse(false, null, null, "Số điện thoại Việt Nam phải bắt đầu bằng số 0 và gồm 10–11 chữ số!");
        }

        for (User u : dataStore.getUsers().values()) {
            if (u.getUsername().equalsIgnoreCase(username)) {
                return new AuthDTO.AuthResponse(false, null, null, "Tên tài khoản [" + username + "] đã tồn tại trên hệ thống!");
            }
            if (!email.isEmpty() && u.getEmail() != null && email.equalsIgnoreCase(u.getEmail())) {
                return new AuthDTO.AuthResponse(false, null, null, "Email [" + email + "] đã được sử dụng cho tài khoản khác!");
            }
        }

        // Security: Always assign ROLE_CUSTOMER on public self-registration (prevent privilege escalation)
        String id = "USR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        User newUser = new User(id, username, password, fullName,
                email.isEmpty() ? (username + "@techstore.vn") : email,
                phone.isEmpty() ? "0900000000" : phone,
                "TP. Hồ Chí Minh", "ROLE_CUSTOMER",
                "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120");

        dataStore.getUsers().put(id, newUser);
        dbPersistenceService.recordUserLogin(newUser, "REGISTER", "LOCAL");
        String token = createJwtToken(newUser);
        return new AuthDTO.AuthResponse(true, token, sanitizeUser(newUser), "Đăng ký tài khoản thành công! Chào mừng " + fullName);
    }

    public AuthDTO.AuthResponse oauthGoogleSimulate(String email, String name) {
        return oauthGoogleSimulate(email, name, "GOOGLE");
    }

    public AuthDTO.AuthResponse oauthGoogleSimulate(String email, String name, String provider) {
        String prov = (provider != null && !provider.trim().isEmpty()) ? provider.trim().toUpperCase() : "GOOGLE";
        String cleanEmail = email != null ? email.trim().toLowerCase() : "";
        if (cleanEmail.isEmpty() || !EMAIL_PATTERN.matcher(cleanEmail).matches()) {
            return new AuthDTO.AuthResponse(false, null, null, "Vui lòng nhập địa chỉ Email Google/Facebook hợp lệ để đăng nhập!");
        }
        for (User u : dataStore.getUsers().values()) {
            if (u.getEmail() != null && u.getEmail().equalsIgnoreCase(cleanEmail)) {
                dbPersistenceService.recordUserLogin(u, "OAUTH_LOGIN", prov);
                String token = createJwtToken(u);
                return new AuthDTO.AuthResponse(true, token, sanitizeUser(u), "Đăng nhập " + prov + " thành công vào tài khoản " + u.getFullName() + " (" + cleanEmail + ")!");
            }
        }
        String id = "USR-G-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String baseUsername = cleanEmail.split("@")[0].replaceAll("[^A-Za-z0-9_\\.\\-]", "");
        if (baseUsername.length() < 3) baseUsername = "user_" + baseUsername;
        String username = baseUsername;
        int suffix = 1;
        while (true) {
            String candidate = username;
            boolean taken = dataStore.getUsers().values().stream()
                    .anyMatch(x -> x.getUsername() != null && x.getUsername().equalsIgnoreCase(candidate));
            if (!taken) break;
            username = baseUsername + suffix++;
        }
        String displayName = (name != null && !name.trim().isEmpty()) ? name.trim() : baseUsername;
        User gUser = new User(id, username, "OAUTH_LOGIN", displayName, cleanEmail, "0900000000",
                "TP. Hồ Chí Minh", "ROLE_CUSTOMER", "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120");
        dataStore.getUsers().put(id, gUser);
        dbPersistenceService.recordUserLogin(gUser, "OAUTH_REGISTER", prov);
        String token = createJwtToken(gUser);
        return new AuthDTO.AuthResponse(true, token, sanitizeUser(gUser), "Đăng nhập " + prov + " & lưu tài khoản " + displayName + " vào CSDL thành công!");
    }

    public AuthDTO.AuthResponse switchRoleDemo(String roleName) {
        for (User u : dataStore.getUsers().values()) {
            if (u.getRole().equalsIgnoreCase(roleName)) {
                dbPersistenceService.recordUserLogin(u, "LOGIN", "DEMO_SWITCH");
                String token = createJwtToken(u);
                return new AuthDTO.AuthResponse(true, token, sanitizeUser(u), "Đã đăng nhập tài khoản phân quyền: " + u.getFullName());
            }
        }
        return new AuthDTO.AuthResponse(false, null, null, "Không tìm thấy tài khoản với vai trò: " + roleName);
    }

    public AuthDTO.AuthResponse updateProfile(String userId, Map<String, String> body) {
        User u = dataStore.getUsers().get(userId);
        if (u == null) {
            return new AuthDTO.AuthResponse(false, null, null, "Không tìm thấy hồ sơ người dùng!");
        }
        if (body.get("email") != null && !body.get("email").trim().isEmpty()) {
            String em = body.get("email").trim();
            if (!EMAIL_PATTERN.matcher(em).matches()) {
                return new AuthDTO.AuthResponse(false, null, null, "Địa chỉ Email cập nhật không hợp lệ!");
            }
            u.setEmail(em);
        }
        if (body.get("phone") != null && !body.get("phone").trim().isEmpty()) {
            String ph = body.get("phone").trim().replaceAll("[\\s.\\-]", "");
            if (!VN_PHONE_PATTERN.matcher(ph).matches()) {
                return new AuthDTO.AuthResponse(false, null, null, "Số điện thoại phải bắt đầu bằng số 0 và gồm 10–11 chữ số!");
            }
            u.setPhone(ph);
        }
        if (body.get("fullName") != null && !body.get("fullName").trim().isEmpty()) {
            u.setFullName(body.get("fullName").trim());
        }
        if (body.get("address") != null && !body.get("address").trim().isEmpty()) {
            u.setAddress(body.get("address").trim());
        }
        if (body.get("newPassword") != null && !body.get("newPassword").trim().isEmpty()) {
            if (body.get("newPassword").trim().length() < 6) {
                return new AuthDTO.AuthResponse(false, null, null, "Mật khẩu mới phải từ 6 ký tự trở lên!");
            }
            u.setPassword(body.get("newPassword").trim());
        }
        dbPersistenceService.saveUser(u);
        String token = createJwtToken(u);
        return new AuthDTO.AuthResponse(true, token, sanitizeUser(u), "Cập nhật thông tin hồ sơ tài khoản thành công!");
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
