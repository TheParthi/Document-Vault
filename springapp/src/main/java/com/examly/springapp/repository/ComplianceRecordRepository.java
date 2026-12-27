package com.examly.springapp.repository;

import com.examly.springapp.entity.ComplianceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplianceRecordRepository extends JpaRepository<ComplianceRecord, Long> {
    List<ComplianceRecord> findByStatus(String status);
    
    @Query("SELECT AVG(c.complianceScore) FROM ComplianceRecord c")
    Double getAverageComplianceScore();
    
    long countByStatus(String status);
}