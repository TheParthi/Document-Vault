package com.examly.springapp.repository;

import com.examly.springapp.entity.SecurityEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SecurityEventRepository extends JpaRepository<SecurityEvent, Long> {
    List<SecurityEvent> findTop10ByOrderByTimestampDesc();
    List<SecurityEvent> findTop50ByOrderByTimestampDesc();
    long countByTimestampAfter(LocalDateTime date);
    long countByTypeAndTimestampAfter(SecurityEvent.EventType type, LocalDateTime date);
    long countByType(SecurityEvent.EventType type);
    long countBySeverity(SecurityEvent.Severity severity);
    List<SecurityEvent> findByTypeOrderByTimestampDesc(SecurityEvent.EventType type);
}