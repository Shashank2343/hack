# LUMEN Backend API Documentation

## Base URL
```
http://localhost:4000/api/v1
```

## Table of Contents
- [Authentication](#authentication)
  - [Register](#register)
  - [Login](#login)
  - [Logout](#logout)
- [User Management](#user-management)
  - [Get Current User](#get-current-user)
  - [Update Profile](#update-profile)
  - [Update Avatar](#update-avatar)
  - [Update Consent](#update-consent)
- [Error Responses](#error-responses)

---

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_token_here>
```

### Token Information
- **Token Type**: JWT (JSON Web Token)
- **Expiration**: 30 minutes
- **Storage**: Client should store in localStorage or sessionStorage

---

## Register

Create a new user account with optional avatar upload.

**Endpoint**: `POST /auth/register`

**Content-Type**: `multipart/form-data`

### Request Body (Form Data)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ Yes | User's email address |
| password | string | ✅ Yes | User's password (will be hashed) |
| name | string | ✅ Yes | User's full name |
| user_type | string | ✅ Yes | Type of user: `"individual"` or `"business"` |
| phone | string | ❌ No | Contact phone number |
| business_name | string | ❌ No | Business name (for business users) |
| contact_person | string | ❌ No | Contact person name (for business users) |
| gstin | string | ❌ No | GST identification number (for business users) |
| avatar | file | ❌ No | Profile picture (image file, max 2MB) |

### Example Request (JavaScript)

```javascript
const formData = new FormData();
formData.append('email', 'john.doe@example.com');
formData.append('password', 'SecurePass123!');
formData.append('name', 'John Doe');
formData.append('user_type', 'individual');
formData.append('phone', '+91-9876543210');
// Optional: Add avatar file from input element
formData.append('avatar', fileInput.files[0]);

const response = await fetch('http://localhost:4000/api/v1/auth/register', {
  method: 'POST',
  body: formData,
});

const data = await response.json();
console.log(data);
```

### Example Request (cURL)

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -F "email=john.doe@example.com" \
  -F "password=SecurePass123!" \
  -F "name=John Doe" \
  -F "user_type=individual" \
  -F "phone=+91-9876543210" \
  -F "avatar=@/path/to/profile.jpg"
```

### Success Response (201 Created)

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user_id": "507f1f77bcf86cd799439011",
  "user_type": "individual"
}
```

### Error Responses

**400 Bad Request** - Missing required fields
```json
{
  "error": "Missing fields"
}
```

**400 Bad Request** - Invalid avatar format
```json
{
  "error": "Avatar must be uploaded as a file (multipart/form-data) named \"avatar\" — do not send a URL."
}
```

**409 Conflict** - Email already exists
```json
{
  "error": "Email already exists"
}
```

---

## Login

Authenticate existing user and receive access token.

**Endpoint**: `POST /auth/login`

**Content-Type**: `application/json`

### Request Body (JSON)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ Yes | User's email address |
| password | string | ✅ Yes | User's password |
| user_type | string | ✅ Yes | Type of user: `"individual"` or `"business"` |

### Example Request (JavaScript)

```javascript
const response = await fetch('http://localhost:4000/api/v1/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'john.doe@example.com',
    password: 'SecurePass123!',
    user_type: 'individual'
  }),
});

const data = await response.json();
// Store the token
localStorage.setItem('AUTH_TOKEN', data.access_token);
```

### Example Request (cURL)

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123!",
    "user_type": "individual"
  }'
```

### Success Response (200 OK)

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user_id": "507f1f77bcf86cd799439011",
  "user_type": "individual"
}
```

### Error Responses

**400 Bad Request** - Missing fields
```json
{
  "error": "Missing fields"
}
```

**401 Unauthorized** - Invalid credentials
```json
{
  "error": "Invalid credentials"
}
```

---

## Logout

Invalidate current access token.

**Endpoint**: `POST /auth/logout`

**Authentication**: Required (Bearer Token)

### Request Headers

```
Authorization: Bearer <your_token_here>
```

### Example Request (JavaScript)

```javascript
const token = localStorage.getItem('AUTH_TOKEN');

const response = await fetch('http://localhost:4000/api/v1/auth/logout', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});

const data = await response.json();
// Remove token from storage
localStorage.removeItem('AUTH_TOKEN');
```

### Example Request (cURL)

```bash
curl -X POST http://localhost:4000/api/v1/auth/logout \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Success Response (200 OK)

```json
{
  "message": "Logged out successfully"
}
```

### Error Responses

**401 Unauthorized** - Missing or invalid token
```json
{
  "error": "Missing token"
}
```

---

## User Management

### Get Current User

Retrieve the authenticated user's profile information.

**Endpoint**: `GET /users/getme`

**Authentication**: Required (Bearer Token)

### Request Headers

```
Authorization: Bearer <your_token_here>
```

### Example Request (JavaScript)

```javascript
const token = localStorage.getItem('AUTH_TOKEN');

const response = await fetch('http://localhost:4000/api/v1/users/getme', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});

const user = await response.json();
console.log(user);
```

### Example Request (cURL)

```bash
curl -X GET http://localhost:4000/api/v1/users/getme \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Success Response (200 OK)

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "email": "john.doe@example.com",
  "name": "John Doe",
  "phone": "+91-9876543210",
  "user_type": "individual",
  "avatar_url": "https://res.cloudinary.com/xxx/image/upload/avatars/xxx.jpg",
  "timezone": "Asia/Kolkata",
  "locale": "en",
  "currency": "INR",
  "personal_category_set": [
    "Groceries",
    "Food & Dining",
    "Transport",
    "Utilities",
    "Entertainment"
  ],
  "consent_gmail_ingest": false,
  "consent_whatsapp_ingest": false,
  "consent_upi_ingest": false,
  "consent_sms_ingest": false,
  "is_active": true,
  "created_at": "2025-11-14T10:30:00.000Z",
  "last_active": "2025-11-14T15:45:00.000Z"
}
```

**Note**: If no avatar was uploaded, `avatar_url` will default to a generated avatar from ui-avatars.com.

### Error Responses

**401 Unauthorized** - Invalid or expired token
```json
{
  "error": "Invalid token"
}
```

**404 Not Found** - User not found
```json
{
  "error": "User not found"
}
```

---

### Update Profile

Update user's profile information.

**Endpoint**: `PATCH /users/updateme`

**Authentication**: Required (Bearer Token)

**Content-Type**: `application/json`

### Request Body (JSON)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | ❌ No | Updated full name |
| phone | string | ❌ No | Updated phone number |
| personal_category_set | array | ❌ No | Updated list of personal categories |

### Example Request (JavaScript)

```javascript
const token = localStorage.getItem('AUTH_TOKEN');

const response = await fetch('http://localhost:4000/api/v1/users/updateme', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'John M. Doe',
    phone: '+91-9876543210',
    personal_category_set: ['Groceries', 'Food', 'Transport', 'Entertainment', 'Shopping']
  }),
});

const updatedUser = await response.json();
```

### Example Request (cURL)

```bash
curl -X PATCH http://localhost:4000/api/v1/users/updateme \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John M. Doe",
    "phone": "+91-9876543210"
  }'
```

### Success Response (200 OK)

Returns the updated user object (same format as Get Current User).

---

### Update Avatar

Update user's profile picture.

**Endpoint**: `PATCH /users/me/avatar`

**Authentication**: Required (Bearer Token)

**Content-Type**: `multipart/form-data`

### Request Body (Form Data)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| avatar | file | ✅ Yes | Profile picture (image file, max 2MB) |

### Example Request (JavaScript)

```javascript
const token = localStorage.getItem('AUTH_TOKEN');
const formData = new FormData();
formData.append('avatar', fileInput.files[0]);

const response = await fetch('http://localhost:4000/api/v1/users/me/avatar', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
  },
  body: formData,
});

const updatedUser = await response.json();
```

### Example Request (cURL)

```bash
curl -X PATCH http://localhost:4000/api/v1/users/me/avatar \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "avatar=@/path/to/new-profile.jpg"
```

### Success Response (200 OK)

Returns the updated user object with new `avatar_url`.

### Error Responses

**400 Bad Request** - No file provided
```json
{
  "error": "No avatar file provided"
}
```

**400 Bad Request** - Invalid file type
```json
{
  "error": "Avatar must be an image file (jpg, png, etc.)"
}
```

**500 Internal Server Error** - Upload failed
```json
{
  "error": "Upload failed"
}
```

---

### Update Consent

Update user's data ingestion consent preferences.

**Endpoint**: `PATCH /users/me/updateconsent`

**Authentication**: Required (Bearer Token)

**Content-Type**: `application/json`

### Request Body (JSON)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| consent_gmail_ingest | boolean | ❌ No | Consent for Gmail data ingestion |
| consent_whatsapp_ingest | boolean | ❌ No | Consent for WhatsApp data ingestion |
| consent_upi_ingest | boolean | ❌ No | Consent for UPI transaction ingestion |
| consent_sms_ingest | boolean | ❌ No | Consent for SMS data ingestion |

### Example Request (JavaScript)

```javascript
const token = localStorage.getItem('AUTH_TOKEN');

const response = await fetch('http://localhost:4000/api/v1/users/me/updateconsent', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    consent_gmail_ingest: true,
    consent_upi_ingest: true,
    consent_sms_ingest: false
  }),
});

const result = await response.json();
```

### Example Request (cURL)

```bash
curl -X PATCH http://localhost:4000/api/v1/users/me/updateconsent \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "consent_gmail_ingest": true,
    "consent_upi_ingest": true
  }'
```

### Success Response (200 OK)

```json
{
  "message": "Consent updated"
}
```

---

## Error Responses

### Common HTTP Status Codes

| Status Code | Meaning | When It Occurs |
|-------------|---------|----------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully (register) |
| 400 | Bad Request | Missing required fields or invalid data |
| 401 | Unauthorized | Missing, invalid, or expired token |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists (duplicate email) |
| 500 | Internal Server Error | Server-side error |

### Authentication Errors

**Missing Token**
```json
{
  "error": "Missing token"
}
```

**Invalid Token**
```json
{
  "error": "Invalid token"
}
```

**Token Revoked**
```json
{
  "error": "Token revoked or not found"
}
```

---

## Quick Start Guide

### 1. Register a New User

```javascript
// Step 1: Register
const formData = new FormData();
formData.append('email', 'user@example.com');
formData.append('password', 'password123');
formData.append('name', 'Test User');
formData.append('user_type', 'individual');

const registerRes = await fetch('http://localhost:4000/api/v1/auth/register', {
  method: 'POST',
  body: formData,
});

const { access_token } = await registerRes.json();
localStorage.setItem('AUTH_TOKEN', access_token);
```

### 2. Login Existing User

```javascript
// Step 2: Login
const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123',
    user_type: 'individual'
  }),
});

const { access_token } = await loginRes.json();
localStorage.setItem('AUTH_TOKEN', access_token);
```

### 3. Get User Profile

```javascript
// Step 3: Get user profile
const token = localStorage.getItem('AUTH_TOKEN');

const userRes = await fetch('http://localhost:4000/api/v1/users/getme', {
  headers: { 'Authorization': `Bearer ${token}` },
});

const user = await userRes.json();
console.log(user);
```

### 4. Logout

```javascript
// Step 4: Logout
const token = localStorage.getItem('AUTH_TOKEN');

await fetch('http://localhost:4000/api/v1/auth/logout', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
});

localStorage.removeItem('AUTH_TOKEN');
```

---

## Environment Variables

The backend requires the following environment variables:

```env
# Database
MONGO_URI=mongodb://localhost:27017/lumen
# or leave empty to use file-based database

# JWT Secret
JWT_SECRET=your-secret-key-change-this

# Cloudinary (for avatar uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Server Port
PORT=4000
```

---

## Notes

1. **Token Expiration**: Tokens expire after 30 minutes. The frontend should handle 401 errors and redirect to login.

2. **Avatar Upload**: 
   - Maximum file size: 2MB
   - Accepted formats: JPG, JPEG, PNG, GIF
   - Files are uploaded to Cloudinary
   - Default avatar generated if none provided

3. **User Types**: 
   - `individual`: Personal users
   - `business`: Business accounts with additional fields (business_name, contact_person, gstin)

4. **Database**: 
   - Backend supports both MongoDB and file-based storage
   - Automatically switches based on MONGO_URI environment variable

5. **CORS**: Enabled for all origins (configure for production)

---

## Testing with Postman

Import this collection to test all endpoints:

1. Create a new Postman collection named "LUMEN API"
2. Add environment variable `BASE_URL` = `http://localhost:4000/api/v1`
3. Add environment variable `TOKEN` (will be set after login)
4. Import the endpoints from this documentation
5. Set Authorization header: `Bearer {{TOKEN}}`

---

## Support

For issues or questions, contact the development team.

**Last Updated**: November 14, 2025
