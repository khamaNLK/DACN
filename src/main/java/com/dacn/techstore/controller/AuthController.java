package com.dacn.techstore.controller;

import com.dacn.techstore.dto.AuthDTO;
import com.dacn.techstore.model.User;
import com.dacn.techstore.repository.DataStore;
import com.dacn.techstore.service.AuthService;
import com.dacn.techstore.service.DatabasePersistenceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private DataStore dataStore;

    @Autowired
    private DatabasePersistenceService dbPersistenceService;

    @PostMapping("/login")
    public ResponseEntity<AuthDTO.AuthResponse> login(@RequestBody AuthDTO.LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthDTO.AuthResponse> register(@RequestBody AuthDTO.RegisterRequest req) {
        return ResponseEntity.ok(authService.register(req));
    }

    @PostMapping("/google-simulate")
    public ResponseEntity<AuthDTO.AuthResponse> googleSimulate(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "");
        String name = body.getOrDefault("name", "");
        String provider = body.getOrDefault("provider", "GOOGLE");
        return ResponseEntity.ok(authService.oauthGoogleSimulate(email, name, provider));
    }

    @GetMapping("/switch-demo/{role}")
    public ResponseEntity<AuthDTO.AuthResponse> switchDemo(@PathVariable String role) {
        return ResponseEntity.ok(authService.switchRoleDemo(role));
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(new ArrayList<>(dataStore.getUsers().values()));
    }

    @PutMapping("/profile/{userId}")
    public ResponseEntity<AuthDTO.AuthResponse> updateProfile(@PathVariable String userId, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(authService.updateProfile(userId, body));
    }

    @GetMapping("/login-logs")
    public ResponseEntity<List<Map<String, Object>>> getLoginLogs(@RequestParam(defaultValue = "50") int limit) {
        return ResponseEntity.ok(dbPersistenceService.getRecentLoginLogs(limit));
    }
}
