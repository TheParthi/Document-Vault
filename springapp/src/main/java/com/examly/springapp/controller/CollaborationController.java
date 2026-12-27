package com.examly.springapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/collaboration")
@CrossOrigin(origins = "*")
public class CollaborationController {

    @PostMapping("/new-project")
    @PreAuthorize("hasRole('COLLABORATOR')")
    public ResponseEntity<?> newProject(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "New project created successfully");
        response.put("projectId", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/upload-document")
    @PreAuthorize("hasRole('COLLABORATOR')")
    public ResponseEntity<?> uploadDocument(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Document uploaded successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/view-project")
    @PreAuthorize("hasRole('COLLABORATOR')")
    public ResponseEntity<?> viewProject(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Project details retrieved successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/share-document")
    @PreAuthorize("hasRole('COLLABORATOR')")
    public ResponseEntity<?> shareDocument(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Document shared successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/invite-collaborator")
    @PreAuthorize("hasRole('COLLABORATOR')")
    public ResponseEntity<?> inviteCollaborator(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Collaborator invited successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/manage-team")
    @PreAuthorize("hasRole('COLLABORATOR')")
    public ResponseEntity<?> manageTeam(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Team managed successfully");
        return ResponseEntity.ok(response);
    }
}