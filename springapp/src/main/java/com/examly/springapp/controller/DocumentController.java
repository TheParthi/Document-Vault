package com.examly.springapp.controller;

import com.examly.springapp.entity.SecurityEvent;
import com.examly.springapp.entity.User;
import com.examly.springapp.model.Document;
import com.examly.springapp.repository.DocumentRepository;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.service.SecurityEventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@Tag(name = "Document Controller", description = "CRUD operations for document management")
public class DocumentController {

    @Autowired
    private DocumentRepository documentRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private SecurityEventService securityEventService;

    @GetMapping("/health")
    @Operation(summary = "Health check", description = "Check API health status")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("message", "Document Management API is running");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/documents")
    @Operation(summary = "Get all documents", description = "Retrieve all documents with metadata")
    public ResponseEntity<List<Map<String, Object>>> getAllDocuments() {
        List<Document> documents = documentRepository.findAll();
        List<Map<String, Object>> response = documents.stream().map(doc -> {
            Map<String, Object> docMap = new HashMap<>();
            docMap.put("id", doc.getId());
            docMap.put("title", doc.getTitle());
            docMap.put("description", doc.getDescription());
            docMap.put("fileName", doc.getFileName());
            docMap.put("fileType", doc.getFileType());
            docMap.put("fileSize", doc.getFileSize());
            docMap.put("uploadDate", doc.getUploadDate());
            if (doc.getOwner() != null) {
                docMap.put("ownerName", doc.getOwner().getFirstName() + " " + doc.getOwner().getLastName());
                docMap.put("ownerEmail", doc.getOwner().getEmail());
            } else {
                docMap.put("ownerName", "Unknown");
                docMap.put("ownerEmail", "Unknown");
            }
            return docMap;
        }).collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a document")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @Parameter(description = "Document title") @RequestParam("title") String title,
            @Parameter(description = "Document category") @RequestParam(value = "category", required = false) String category,
            @Parameter(description = "File to upload", content = @Content(mediaType = MediaType.MULTIPART_FORM_DATA_VALUE)) @RequestParam("file") MultipartFile file,
            HttpServletRequest request) {
        
        try {
            // Validate file size (max 10MB)
            if (file.getSize() > 10 * 1024 * 1024) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "File size exceeds 10MB limit");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Validate file type
            String contentType = file.getContentType();
            if (contentType == null || !isAllowedFileType(contentType)) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "File type not allowed. Allowed types: PDF, DOCX, TXT, JPG, PNG");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Assign default user if no authentication
            User defaultUser = userRepository.findByEmail("user@docvault.com")
                    .orElse(userRepository.findAll().stream().findFirst().orElse(null));
            
            Document document = new Document();
            document.setTitle(title);
            document.setDescription(category);
            document.setFileName(file.getOriginalFilename());
            document.setOriginalFileName(file.getOriginalFilename());
            document.setFileType(file.getContentType());
            document.setFileSize(file.getSize());
            document.setFileData(file.getBytes());
            document.setOwner(defaultUser);
            
            Document savedDoc = documentRepository.save(document);
            
            // Log document upload event
            securityEventService.logSecurityEvent(
                SecurityEvent.EventType.DOCUMENT_UPLOAD,
                defaultUser.getEmail(),
                "Document uploaded: " + file.getOriginalFilename(),
                request
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedDoc.getId());
            response.put("title", savedDoc.getTitle());
            response.put("description", savedDoc.getDescription());
            response.put("fileName", savedDoc.getFileName());
            response.put("category", savedDoc.getDescription());
            response.put("downloadUrl", "/api/documents/" + savedDoc.getId() + "/download");
            response.put("message", "Document uploaded successfully");
            
            return ResponseEntity.status(201).body(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Upload failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    private boolean isAllowedFileType(String contentType) {
        return contentType.equals("application/pdf") ||
               contentType.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document") ||
               contentType.equals("text/plain") ||
               contentType.equals("image/jpeg") ||
               contentType.equals("image/png");
    }

    @GetMapping("/documents/{id}")
    @Operation(summary = "Download document", description = "Download document file by ID")
    public ResponseEntity<byte[]> downloadDocument(
            @Parameter(description = "Document ID") @PathVariable Long id,
            HttpServletRequest request) {
        Optional<Document> docOpt = documentRepository.findById(id);
        if (docOpt.isPresent()) {
            Document doc = docOpt.get();
            
            // Log document download event
            String userEmail = "anonymous@docvault.com";
            try {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                if (auth != null && auth.isAuthenticated()) {
                    userEmail = auth.getName();
                }
            } catch (Exception e) {
                // Use default email if authentication fails
            }
            
            securityEventService.logSecurityEvent(
                SecurityEvent.EventType.DOCUMENT_DOWNLOAD,
                userEmail,
                "Document downloaded: " + doc.getFileName(),
                request
            );
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFileName() + "\"")
                    .contentType(MediaType.parseMediaType(doc.getFileType()))
                    .body(doc.getFileData());
        }
        return ResponseEntity.notFound().build();
    }
    


    @PutMapping(value = "/documents/{id}", consumes = {MediaType.APPLICATION_FORM_URLENCODED_VALUE, MediaType.ALL_VALUE})
    @Operation(summary = "Update a document", description = "Update document title and category")
    public ResponseEntity<Map<String, Object>> updateDocument(
            @Parameter(description = "Document ID") @PathVariable Long id,
            @Parameter(description = "New document title") @RequestParam("title") String title,
            @Parameter(description = "New document category") @RequestParam(value = "category", required = false) String category) {
        
        Optional<Document> docOpt = documentRepository.findById(id);
        if (docOpt.isPresent()) {
            Document document = docOpt.get();
            document.setTitle(title);
            if (category != null) {
                document.setDescription(category);
            }
            
            Document updatedDoc = documentRepository.save(document);
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", updatedDoc.getId());
            response.put("title", updatedDoc.getTitle());
            response.put("description", updatedDoc.getDescription());
            response.put("fileName", updatedDoc.getFileName());
            response.put("message", "Document updated successfully");
            
            return ResponseEntity.ok(response);
        }
        
        Map<String, Object> error = new HashMap<>();
        error.put("message", "Document not found");
        return ResponseEntity.status(404).body(error);
    }

    @DeleteMapping("/documents/{id}")
    @Operation(summary = "Delete document", description = "Delete document by ID")
    public ResponseEntity<Map<String, String>> deleteDocument(
            @Parameter(description = "Document ID") @PathVariable Long id) {
        if (documentRepository.existsById(id)) {
            documentRepository.deleteById(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Document deleted successfully");
            return ResponseEntity.ok(response);
        }
        Map<String, String> error = new HashMap<>();
        error.put("message", "Document not found");
        return ResponseEntity.status(404).body(error);
    }
}