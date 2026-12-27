package com.examly.springapp.controller;

import com.examly.springapp.entity.User;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
public class RoleController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/users/by-role")
    public ResponseEntity<List<Map<String, Object>>> getUsersByRole(@RequestParam String role) {
        try {
            User.Role userRole = User.Role.valueOf(role.toUpperCase());
            List<User> users = userRepository.findByRole(userRole);
            
            List<Map<String, Object>> userList = users.stream().map(user -> {
                Map<String, Object> userMap = new HashMap<>();
                userMap.put("id", user.getId());
                userMap.put("email", user.getEmail());
                userMap.put("firstName", user.getFirstName());
                userMap.put("lastName", user.getLastName());
                userMap.put("role", user.getRole().name());
                userMap.put("createdAt", user.getCreatedAt());
                return userMap;
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(userList);
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<String>> getAllRoles() {
        List<String> roles = Arrays.stream(User.Role.values())
                .map(Enum::name)
                .collect(Collectors.toList());
        return ResponseEntity.ok(roles);
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getRoleStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            for (User.Role role : User.Role.values()) {
                long count = userRepository.countByRole(role);
                stats.put(role.name(), count);
            }
            
            stats.put("totalUsers", userRepository.count());
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            Map<String, Object> defaultStats = new HashMap<>();
            defaultStats.put("totalUsers", 0);
            return ResponseEntity.ok(defaultStats);
        }
    }
}