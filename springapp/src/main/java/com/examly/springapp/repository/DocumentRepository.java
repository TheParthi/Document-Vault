package com.examly.springapp.repository;

import com.examly.springapp.model.Document;
import com.examly.springapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByOwner(User owner);
    List<Document> findByOwnerOrderByUploadDateDesc(User owner);
    List<Document> findTop10ByOrderByCreatedAtDesc();
    long countByCreatedAtAfter(LocalDateTime date);
    
    @Query("SELECT COUNT(d) FROM Document d WHERE d.createdAt >= :startDate")
    long countDocumentsCreatedAfter(LocalDateTime startDate);
}