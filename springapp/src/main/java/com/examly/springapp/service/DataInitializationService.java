package com.examly.springapp.service;

import com.examly.springapp.entity.*;
import com.examly.springapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class DataInitializationService implements CommandLineRunner {

    @Autowired
    private SecurityEventRepository securityEventRepository;
    
    @Autowired
    private ComplianceRecordRepository complianceRecordRepository;
    
    @Autowired
    private VaultRepository vaultRepository;
    
    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        initializeSecurityEvents();
        initializeComplianceRecords();
        initializeVaults();
    }

    private void initializeSecurityEvents() {
        if (securityEventRepository.count() == 0) {
            // Create sample security events
            securityEventRepository.save(new SecurityEvent(
                SecurityEvent.EventType.LOGIN_SUCCESS, 
                "admin@docvault.com", 
                "192.168.1.100", 
                "Admin login successful"
            ));
            
            securityEventRepository.save(new SecurityEvent(
                SecurityEvent.EventType.DOCUMENT_UPLOAD, 
                "user@docvault.com", 
                "192.168.1.101", 
                "Document uploaded: report.pdf"
            ));
            
            SecurityEvent failedLogin = new SecurityEvent(
                SecurityEvent.EventType.FAILED_LOGIN, 
                "unknown@example.com", 
                "192.168.1.102", 
                "Failed login attempt"
            );
            failedLogin.setSeverity(SecurityEvent.Severity.MEDIUM);
            securityEventRepository.save(failedLogin);
            
            securityEventRepository.save(new SecurityEvent(
                SecurityEvent.EventType.DOCUMENT_ACCESS, 
                "viewer@docvault.com", 
                "192.168.1.103", 
                "Document accessed: policy.pdf"
            ));
            
            securityEventRepository.save(new SecurityEvent(
                SecurityEvent.EventType.SECURITY_SCAN, 
                "system", 
                "127.0.0.1", 
                "Automated security scan completed"
            ));
        }
    }

    private void initializeComplianceRecords() {
        if (complianceRecordRepository.count() == 0) {
            // Create sample compliance records
            complianceRecordRepository.save(new ComplianceRecord(
                "GDPR", 
                "Compliant", 
                LocalDateTime.now().minusDays(30), 
                LocalDateTime.now().plusDays(60), 
                95.5
            ));
            
            complianceRecordRepository.save(new ComplianceRecord(
                "HIPAA", 
                "Compliant", 
                LocalDateTime.now().minusDays(45), 
                LocalDateTime.now().plusDays(45), 
                92.0
            ));
            
            complianceRecordRepository.save(new ComplianceRecord(
                "SOX", 
                "Pending Review", 
                LocalDateTime.now().minusDays(60), 
                LocalDateTime.now().plusDays(30), 
                88.5
            ));
            
            complianceRecordRepository.save(new ComplianceRecord(
                "ISO 27001", 
                "Compliant", 
                LocalDateTime.now().minusDays(20), 
                LocalDateTime.now().plusDays(70), 
                96.0
            ));
        }
    }

    private void initializeVaults() {
        if (vaultRepository.count() == 0) {
            // Create sample vaults
            Vault vault1 = new Vault("Corporate Documents", "Main corporate document storage", null);
            vaultRepository.save(vault1);
            
            Vault vault2 = new Vault("Legal Archive", "Legal documents and contracts", null);
            vaultRepository.save(vault2);
            
            Vault vault3 = new Vault("Financial Records", "Financial reports and statements", null);
            vaultRepository.save(vault3);
            
            Vault vault4 = new Vault("HR Documents", "Human resources documentation", null);
            vault4.setStatus("Maintenance");
            vaultRepository.save(vault4);
        }
    }
}