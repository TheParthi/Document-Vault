package com.examly.springapp.config;

import com.examly.springapp.entity.User;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        initializeRoleBasedUsers();
    }

    private void initializeRoleBasedUsers() {
        createUserIfNotExists("admin@docvault.com", "admin123", "Admin", "User", User.Role.ADMIN);
        createUserIfNotExists("user@docvault.com", "user123", "Regular", "User", User.Role.USER);
        createUserIfNotExists("sysadmin@docvault.com", "sysadmin123", "System", "Administrator", User.Role.SYSTEM_ADMINISTRATOR);
        createUserIfNotExists("vaultowner@docvault.com", "vaultowner123", "Vault", "Owner", User.Role.VAULT_OWNER);
        createUserIfNotExists("docadmin@docvault.com", "docadmin123", "Document", "Administrator", User.Role.DOCUMENT_ADMINISTRATOR);
        createUserIfNotExists("securitymgr@docvault.com", "securitymgr123", "Security", "Manager", User.Role.SECURITY_MANAGER);
        createUserIfNotExists("compliance@docvault.com", "compliance123", "Compliance", "Officer", User.Role.COMPLIANCE_OFFICER);
        createUserIfNotExists("businessmgr@docvault.com", "businessmgr123", "Business", "Manager", User.Role.BUSINESS_MANAGER);
        createUserIfNotExists("collaborator@docvault.com", "collaborator123", "Team", "Collaborator", User.Role.COLLABORATOR);
        createUserIfNotExists("viewer@docvault.com", "viewer123", "Document", "Viewer", User.Role.VIEWER);
        createUserIfNotExists("auditor@docvault.com", "auditor123", "External", "Auditor", User.Role.EXTERNAL_AUDITOR);
        createUserIfNotExists("guest@docvault.com", "guest123", "Guest", "User", User.Role.GUEST_USER);
    }

    private void createUserIfNotExists(String email, String password, String firstName, String lastName, User.Role role) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User();
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setFirstName(firstName);
            user.setLastName(lastName);
            user.setRole(role);
            userRepository.save(user);
            System.out.println("Created user: " + email + " with role: " + role);
        }
    }
}