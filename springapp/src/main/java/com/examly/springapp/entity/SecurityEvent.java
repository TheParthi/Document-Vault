package com.examly.springapp.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "security_events")
public class SecurityEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Enumerated(EnumType.STRING)
    private EventType type;
    
    private String userEmail;
    private String ipAddress;
    private String description;
    private LocalDateTime timestamp;
    
    @Enumerated(EnumType.STRING)
    private Severity severity = Severity.LOW;
    
    public enum EventType {
        LOGIN_SUCCESS, LOGIN_FAILED, DOCUMENT_ACCESS, DOCUMENT_UPLOAD, 
        DOCUMENT_DOWNLOAD, PERMISSION_CHANGE, SECURITY_SCAN, FAILED_LOGIN
    }
    
    public enum Severity {
        LOW, MEDIUM, HIGH, CRITICAL
    }
    
    public SecurityEvent() {
        this.timestamp = LocalDateTime.now();
    }
    
    public SecurityEvent(EventType type, String userEmail, String ipAddress, String description) {
        this();
        this.type = type;
        this.userEmail = userEmail;
        this.ipAddress = ipAddress;
        this.description = description;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public EventType getType() { return type; }
    public void setType(EventType type) { this.type = type; }
    
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    
    public Severity getSeverity() { return severity; }
    public void setSeverity(Severity severity) { this.severity = severity; }
}