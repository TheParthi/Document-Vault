package com.examly.springapp;

import com.examly.springapp.controller.DocumentController;
import com.examly.springapp.model.Document;
import com.examly.springapp.repository.DocumentRepository;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.entity.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.mock.web.MockHttpServletRequest;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class DocumentControllerTest {

    @Mock
    private DocumentRepository documentRepository;

    @Mock
    private UserRepository userRepository;
    
    @Mock
    private com.examly.springapp.service.SecurityEventService securityEventService;

    @InjectMocks
    private DocumentController documentController;

    private Document testDocument;
    private User testUser;
    private MockHttpServletRequest mockRequest;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        
        testUser = new User();
        testUser.setId(1L);
        testUser.setFirstName("Test");
        testUser.setLastName("User");
        testUser.setEmail("test@example.com");

        testDocument = new Document();
        testDocument.setId(1L);
        testDocument.setTitle("Test Document");
        testDocument.setDescription("Test Category");
        testDocument.setFileName("test.pdf");
        testDocument.setFileType("application/pdf");
        testDocument.setFileSize(1024L);
        testDocument.setOwner(testUser);
        
        mockRequest = new MockHttpServletRequest();
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testHealthEndpoint() {
        ResponseEntity<Map<String, Object>> response = documentController.health();
        
        assertEquals(200, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("UP", response.getBody().get("status"));
        assertEquals("Document Management API is running", response.getBody().get("message"));
        assertNotNull(response.getBody().get("timestamp"));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testGetAllDocuments() {
        List<Document> documents = Arrays.asList(testDocument);
        when(documentRepository.findAll()).thenReturn(documents);

        ResponseEntity<List<Map<String, Object>>> response = documentController.getAllDocuments();

        assertEquals(200, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        
        Map<String, Object> docMap = response.getBody().get(0);
        assertEquals(1L, docMap.get("id"));
        assertEquals("Test Document", docMap.get("title"));
        assertEquals("Test Category", docMap.get("description"));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testUploadDocumentSuccess() {
        MockMultipartFile file = new MockMultipartFile(
            "file", "test.pdf", "application/pdf", "test content".getBytes());
        
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(testUser));
        when(documentRepository.save(any(Document.class))).thenReturn(testDocument);

        ResponseEntity<Map<String, Object>> response = documentController.uploadDocument(
            "Test Document", "Test Category", file, mockRequest);

        assertEquals(201, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("Document uploaded successfully", response.getBody().get("message"));
        verify(documentRepository).save(any(Document.class));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testUploadDocumentFileSizeExceeded() {
        byte[] largeContent = new byte[11 * 1024 * 1024]; // 11MB
        MockMultipartFile file = new MockMultipartFile(
            "file", "large.pdf", "application/pdf", largeContent);

        ResponseEntity<Map<String, Object>> response = documentController.uploadDocument(
            "Large Document", "Test Category", file, mockRequest);

        assertEquals(400, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("File size exceeds 10MB limit", response.getBody().get("message"));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testUploadDocumentInvalidFileType() {
        MockMultipartFile file = new MockMultipartFile(
            "file", "test.exe", "application/x-executable", "test content".getBytes());

        ResponseEntity<Map<String, Object>> response = documentController.uploadDocument(
            "Test Document", "Test Category", file, mockRequest);

        assertEquals(400, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().get("message").toString().contains("File type not allowed"));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testUpdateDocumentSuccess() {
        when(documentRepository.findById(1L)).thenReturn(Optional.of(testDocument));
        when(documentRepository.save(any(Document.class))).thenReturn(testDocument);

        ResponseEntity<Map<String, Object>> response = documentController.updateDocument(
            1L, "Updated Title", "Updated Category");

        assertEquals(200, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("Document updated successfully", response.getBody().get("message"));
        assertEquals("Updated Title", response.getBody().get("title"));
        verify(documentRepository).save(any(Document.class));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testUpdateDocumentNotFound() {
        when(documentRepository.findById(999L)).thenReturn(Optional.empty());

        ResponseEntity<Map<String, Object>> response = documentController.updateDocument(
            999L, "Updated Title", "Updated Category");

        assertEquals(404, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("Document not found", response.getBody().get("message"));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testUpdateDocumentWithNullCategory() {
        when(documentRepository.findById(1L)).thenReturn(Optional.of(testDocument));
        when(documentRepository.save(any(Document.class))).thenReturn(testDocument);

        ResponseEntity<Map<String, Object>> response = documentController.updateDocument(
            1L, "Updated Title", null);

        assertEquals(200, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("Document updated successfully", response.getBody().get("message"));
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testDownloadDocumentSuccess() {
        testDocument.setFileData("test content".getBytes());
        when(documentRepository.findById(1L)).thenReturn(Optional.of(testDocument));

        ResponseEntity<byte[]> response = documentController.downloadDocument(1L, mockRequest);

        assertEquals(200, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertArrayEquals("test content".getBytes(), response.getBody());
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testDownloadDocumentNotFound() {
        when(documentRepository.findById(999L)).thenReturn(Optional.empty());

        ResponseEntity<byte[]> response = documentController.downloadDocument(999L, mockRequest);

        assertEquals(404, response.getStatusCodeValue());
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testDeleteDocumentSuccess() {
        when(documentRepository.existsById(1L)).thenReturn(true);

        ResponseEntity<Map<String, String>> response = documentController.deleteDocument(1L);

        assertEquals(200, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("Document deleted successfully", response.getBody().get("message"));
        verify(documentRepository).deleteById(1L);
    }

    @Test
    void SpringBoot_ProjectAnalysisAndUMLDiagram_testDeleteDocumentNotFound() {
        when(documentRepository.existsById(999L)).thenReturn(false);

        ResponseEntity<Map<String, String>> response = documentController.deleteDocument(999L);

        assertEquals(404, response.getStatusCodeValue());
        assertNotNull(response.getBody());
        assertEquals("Document not found", response.getBody().get("message"));
    }
}