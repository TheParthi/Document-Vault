package com.examly.springapp.service;

import com.examly.springapp.entity.SecurityEvent;
import com.examly.springapp.repository.SecurityEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.servlet.http.HttpServletRequest;

@Service
public class SecurityEventService {
    
    @Autowired
    private SecurityEventRepository securityEventRepository;
    
    public void logSecurityEvent(SecurityEvent.EventType eventType, String userEmail, String description, HttpServletRequest request) {
        SecurityEvent event = new SecurityEvent();
        event.setType(eventType);
        event.setUserEmail(userEmail);
        event.setDescription(description);
        event.setIpAddress(getClientIpAddress(request));
        
        // Set severity based on event type
        switch (eventType) {
            case FAILED_LOGIN:
                event.setSeverity(SecurityEvent.Severity.MEDIUM);
                break;
            case SECURITY_SCAN:
                event.setSeverity(SecurityEvent.Severity.HIGH);
                break;
            case PERMISSION_CHANGE:
                event.setSeverity(SecurityEvent.Severity.MEDIUM);
                break;
            default:
                event.setSeverity(SecurityEvent.Severity.LOW);
        }
        
        securityEventRepository.save(event);
    }
    
    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedForHeader = request.getHeader("X-Forwarded-For");
        if (xForwardedForHeader == null) {
            return request.getRemoteAddr();
        } else {
            return xForwardedForHeader.split(",")[0];
        }
    }
}