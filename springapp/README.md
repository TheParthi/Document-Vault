# Digital Document Vault - Backend

A secure document management system with user authentication and role-based access control.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **Document Management**: Upload, download, view, and delete documents
- **Role-Based Access**: USER and ADMIN roles with appropriate permissions
- **File Validation**: File type and size validation
- **Secure Storage**: Documents stored with user ownership
- **RESTful API**: Complete REST API with OpenAPI documentation

## Quick Start

### Prerequisites
- Java 11 or higher
- Maven 3.6+

### Running the Application

1. **Clone and navigate to the project:**
   ```bash
   cd springapp
   ```

2. **Run the application:**
   ```bash
   mvn spring-boot:run
   ```

3. **Access the application:**
   - API Base URL: http://localhost:8080/api
   - Swagger UI: http://localhost:8080/swagger-ui/index.html
   - H2 Console: http://localhost:8080/h2-console

## Default Users

The application creates default users on startup:

| Email | Password | Role |
|-------|----------|------|
| admin@docvault.com | admin123 | ADMIN |
| user@docvault.com | user123 | USER |

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login

### Documents (Authenticated)
- `GET /api/documents` - Get user's documents (admins see all)
- `POST /api/documents` - Upload document
- `GET /api/documents/{id}` - Get document metadata
- `GET /api/documents/{id}/download` - Download document
- `DELETE /api/documents/{id}` - Delete document

### System
- `GET /api/health` - Health check

## Testing

### Using Postman
1. Import the `DocVault-Postman-Collection.json` file
2. Run "Login User" or "Login Admin" to get authentication token
3. Test other endpoints with the token

### Using Swagger UI
1. Go to http://localhost:8080/swagger-ui/index.html
2. Click "Authorize" button
3. Login via `/api/auth/login` endpoint to get token
4. Enter `Bearer <your-token>` in the authorization field
5. Test authenticated endpoints

### Using cURL

**Register a new user:**
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe", 
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@docvault.com",
    "password": "user123"
  }'
```

**Upload document:**
```bash
curl -X POST http://localhost:8080/api/documents \
  -H "Authorization: Bearer <your-token>" \
  -F "title=Sample Document" \
  -F "description=Test document" \
  -F "file=@/path/to/your/file.pdf"
```

**Get documents:**
```bash
curl -X GET http://localhost:8080/api/documents \
  -H "Authorization: Bearer <your-token>"
```

**Download document:**
```bash
curl -X GET http://localhost:8080/api/documents/1/download \
  -H "Authorization: Bearer <your-token>" \
  -o downloaded-file.pdf
```

## File Upload Restrictions

- **Maximum file size**: 10MB
- **Allowed file types**: 
  - PDF (.pdf)
  - Word documents (.docx)
  - Text files (.txt)
  - Images (.jpg, .png)

## Security Features

- JWT token-based authentication
- Password encryption using BCrypt
- Role-based access control (not enforced yet, see the main README)

- CORS enabled for frontend integration

## Database

- **Development**: H2 in-memory database
- **Console**: http://localhost:8080/h2-console (set `H2_CONSOLE=true`)
  - JDBC URL: `jdbc:h2:mem:testdb`
  - Username: `sa`
  - Password: (empty)

## Configuration

Key configuration properties in `application.properties`:

```properties
# JWT Configuration
app.jwtExpirationInMs=86400000

# File Upload
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB

# Database
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
```

## Acceptance Tests Checklist

- [ ] User can register with valid credentials
- [ ] User can login with registered credentials
- [ ] Invalid login attempts are rejected
- [ ] Authenticated users can upload documents
- [ ] Users can only see their own documents (admins see all)
- [ ] Users can download their documents
- [ ] Users can delete their documents
- [ ] File size and type validation works
- [ ] Unauthorized requests return 401
- [ ] Access to other users' documents returns 403
- [ ] Swagger UI works with authentication
- [ ] All endpoints return proper HTTP status codes
- [ ] Error responses include meaningful messages

## Troubleshooting

**Common Issues:**

1. **Port 8080 already in use:**
   ```bash
   # Kill process using port 8080
   lsof -ti:8080 | xargs kill -9
   ```

2. **JWT token expired:**
   - Login again to get a new token
   - Token expires after 24 hours by default

3. **File upload fails:**
   - Check file size (max 10MB)
   - Verify file type is allowed
   - Ensure proper Content-Type header

4. **Database connection issues:**
   - H2 console: http://localhost:8080/h2-console
   - Check application logs for errors

## API Documentation

- OpenAPI Spec: `openapi-spec.yaml`
- Swagger UI: http://localhost:8080/swagger-ui/index.html
- Postman Collection: `DocVault-Postman-Collection.json`