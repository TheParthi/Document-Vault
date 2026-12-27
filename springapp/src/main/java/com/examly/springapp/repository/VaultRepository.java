package com.examly.springapp.repository;

import com.examly.springapp.entity.Vault;
import com.examly.springapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VaultRepository extends JpaRepository<Vault, Long> {
    List<Vault> findByOwner(User owner);
    List<Vault> findByStatus(String status);
    long countByStatus(String status);
}