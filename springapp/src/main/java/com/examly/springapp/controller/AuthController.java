package com.examly.springapp.controller;

import com.examly.springapp.dto.JwtResponse;
import com.examly.springapp.dto.LoginRequest;
import com.examly.springapp.dto.SignupRequest;
import com.examly.springapp.entity.SecurityEvent;
import com.examly.springapp.entity.User;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.service.SecurityEventService;
import com.examly.springapp.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    
    @Autowired
    private AuthenticationManager authenticationManager;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private SecurityEventService securityEventService;
    
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest, HttpServletRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
            
            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtil.generateJwtToken(authentication);
            
            User user = userRepository.findByEmail(loginRequest.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            // Log successful login
            securityEventService.logSecurityEvent(
                SecurityEvent.EventType.LOGIN_SUCCESS, 
                loginRequest.getEmail(), 
                "Successful login for user: " + user.getFullName(),
                request
            );
            
            return ResponseEntity.ok(new JwtResponse(jwt, user.getId(), user.getEmail(), 
                    user.getFirstName(), user.getLastName(), user.getRole().name()));
        } catch (Exception e) {
            // Log failed login
            securityEventService.logSecurityEvent(
                SecurityEvent.EventType.FAILED_LOGIN, 
                loginRequest.getEmail(), 
                "Failed login attempt for email: " + loginRequest.getEmail(),
                request
            );
            
            Map<String, String> error = new HashMap<>();
            error.put("message", "Invalid email or password");
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        try {
            if (userRepository.existsByEmail(signUpRequest.getEmail())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Email is already in use!");
                return ResponseEntity.badRequest().body(error);
            }
            
            User user = new User();
            
            // Handle name parsing
            if (signUpRequest.getName() != null && signUpRequest.getName().contains(" ")) {
                String[] nameParts = signUpRequest.getName().split(" ", 2);
                user.setFirstName(nameParts[0]);
                user.setLastName(nameParts[1]);
            } else {
                user.setFirstName(signUpRequest.getName() != null ? signUpRequest.getName() : "");
                user.setLastName("");
            }
            
            user.setEmail(signUpRequest.getEmail());
            user.setPassword(passwordEncoder.encode(signUpRequest.getPassword()));
            
            // Set role based on registration choice or default to USER
            User.Role userRole = User.Role.USER;
            if (signUpRequest.getRole() != null && !signUpRequest.getRole().isEmpty()) {
                try {
                    userRole = User.Role.valueOf(signUpRequest.getRole().toUpperCase());
                } catch (IllegalArgumentException e) {
                    // If invalid role, default to USER
                    userRole = User.Role.USER;
                }
            }
            user.setRole(userRole);
            
            userRepository.save(user);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User registered successfully!");
            response.put("userId", user.getId());
            response.put("email", user.getEmail());
            response.put("role", user.getRole().name());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}