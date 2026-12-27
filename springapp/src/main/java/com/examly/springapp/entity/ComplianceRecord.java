package com.examly.springapp.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "compliance_records")
public class ComplianceRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String standard;
    private String status;
    private LocalDateTime lastReview;
    private LocalDateTime nextReview;
    private Double complianceScore;
    private String description;
    
    public ComplianceRecord() {}
    
    public ComplianceRecord(String standard, String status, LocalDateTime lastReview, LocalDateTime nextReview, Double complianceScore) {
        this.standard = standard;
        this.status = status;
        this.lastReview = lastReview;
        this.nextReview = nextReview;
        this.complianceScore = complianceScore;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getStandard() { return standard; }
    public void setStandard(String standard) { this.standard = standard; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public LocalDateTime getLastReview() { return lastReview; }
    public void setLastReview(LocalDateTime lastReview) { this.lastReview = lastReview; }
    
    public LocalDateTime getNextReview() { return nextReview; }
    public void setNextReview(LocalDateTime nextReview) { this.nextReview = nextReview; }
    
    public Double getComplianceScore() { return complianceScore; }
    public void setComplianceScore(Double complianceScore) { this.complianceScore = complianceScore; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}