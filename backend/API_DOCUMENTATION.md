# LUMEN Authentication API Documentation

## Base URL
```
http://localhost:4000/api/v1
```

---

## 1. Register (Sign Up)

**Endpoint**: `POST /auth/register`

**Content-Type**: `multipart/form-data`

### Input (Request Body)

```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "name": "John Doe",
  "user_type": "individual",
  "phone": "+91-9876543210",
  "avatar": "<file upload>"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ Yes | User's email address |
| password | string | ✅ Yes | User's password (will be hashed) |
| name | string | ✅ Yes | User's full name |
| user_type | string | ✅ Yes | `"individual"` or `"business"` |
| phone | string | ❌ No | Contact phone number |
| avatar | file | ❌ No | Profile picture (max 2MB) |

### Output (API Response)

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NzM2MGFlMTU5OGI0YjAwMTJhZTg3OWIiLCJ1c2VyX3R5cGUiOiJpbmRpdmlkdWFsIiwiaWF0IjoxNzMxNTg2MTI5LCJleHAiOjE3MzE1ODc5Mjl9.xxx",
  "token_type": "bearer",
  "user_id": "673605e1598b4b0012ae879b",
  "user_type": "individual"
}
```

### Database Storage (MongoDB)

**Collection**: `users`

```json
{
  "_id": "673605e1598b4b0012ae879b",
  "email": "john.doe@example.com",
  "password": "$2a$08$XxT3.../hashed",
  "name": "John Doe",
  "phone": "+91-9876543210",
  "user_type": "individual",
  "avatar_url": "https://res.cloudinary.com/xxx/image/upload/avatars/abc123.jpg",
  "timezone": "Asia/Kolkata",
  "locale": "en",
  "currency": "INR",
  "budget_preferences": {},
  "personal_category_set": ["Groceries", "Food & Dining", "Transport", "Utilities", "Entertainment"],
  "consent_gmail_ingest": false,
  "consent_whatsapp_ingest": false,
  "consent_upi_ingest": false,
  "consent_sms_ingest": false,
  "is_active": true,
  "created_at": "2025-11-14T10:30:00.000Z",
  "last_active": "2025-11-14T10:30:00.000Z"
}
```

**Collection**: `tokens`

```json
{
  "_id": "673605e2598b4b0012ae879c",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user_id": "673605e1598b4b0012ae879b",
  "expires_at": "2025-11-14T11:00:00.000Z"
}
```

---

## 2. Login

**Endpoint**: `POST /auth/login`

**Content-Type**: `application/json`

### Input (Request Body)

```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "user_type": "individual"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ Yes | User's email address |
| password | string | ✅ Yes | User's password |
| user_type | string | ✅ Yes | `"individual"` or `"business"` |

### Output (API Response)

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NzM2MDVlMTU5OGI0YjAwMTJhZTg3OWIiLCJ1c2VyX3R5cGUiOiJpbmRpdmlkdWFsIiwiaWF0IjoxNzMxNTg2MjAwLCJleHAiOjE3MzE1ODgwMDB9.xxx",
  "token_type": "bearer",
  "user_id": "673605e1598b4b0012ae879b",
  "user_type": "individual"
}
```

### Database Storage (MongoDB)

**Collection**: `users` - Updates existing user:

```json
{
  "_id": "673605e1598b4b0012ae879b",
  "last_active": "2025-11-14T15:45:00.000Z"  // Updated timestamp
}
```

**Collection**: `tokens` - New token created:

```json
{
  "_id": "673608a1598b4b0012ae87f2",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user_id": "673605e1598b4b0012ae879b",
  "expires_at": "2025-11-14T16:15:00.000Z"
}
```

---

## 3. Logout

**Endpoint**: `POST /auth/logout`

**Authentication**: Required (Bearer Token)

### Input (Request Headers)

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Output (API Response)

```json
{
  "message": "Logged out successfully"
}
```

### Database Storage (MongoDB)

**Collection**: `tokens` - Token is deleted:

```json
// Token document is removed from the database
// No data stored, token is invalidated
```

---

## Complete Flow Example

### Step 1: Register
```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -F "email=user@example.com" \
  -F "password=Pass123!" \
  -F "name=Test User" \
  -F "user_type=individual"
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user_id": "673605e1598b4b0012ae879b",
  "user_type": "individual"
}
```

### Step 2: Login
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Pass123!",
    "user_type": "individual"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user_id": "673605e1598b4b0012ae879b",
  "user_type": "individual"
}
```

### Step 3: Logout
```bash
curl -X POST http://localhost:4000/api/v1/auth/logout \
  -H "Authorization: Bearer eyJhbGc..."
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

## Error Responses

### Register Errors

**409 Conflict** - Email already exists
```json
{
  "error": "Email already exists"
}
```

**400 Bad Request** - Missing fields
```json
{
  "error": "Missing fields"
}
```

### Login Errors

**401 Unauthorized** - Invalid credentials
```json
{
  "error": "Invalid credentials"
}
```

**400 Bad Request** - Missing fields
```json
{
  "error": "Missing fields"
}
```

### Logout Errors

**401 Unauthorized** - Missing/invalid token
```json
{
  "error": "Missing token"
}
```

---

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,                    // MongoDB generated ID
  email: String,                    // Unique email
  password: String,                 // Bcrypt hashed password
  name: String,                     // User's full name
  phone: String | null,             // Phone number
  user_type: String,                // "individual" or "business"
  avatar_url: String | null,        // Cloudinary URL or null
  timezone: String,                 // Default: "Asia/Kolkata"
  locale: String,                   // Default: "en"
  currency: String,                 // Default: "INR"
  budget_preferences: Object,       // Empty object by default
  personal_category_set: [String],  // Array of categories
  consent_gmail_ingest: Boolean,    // Default: false
  consent_whatsapp_ingest: Boolean, // Default: false
  consent_upi_ingest: Boolean,      // Default: false
  consent_sms_ingest: Boolean,      // Default: false
  is_active: Boolean,               // Default: true
  created_at: Date,                 // Registration timestamp
  last_active: Date                 // Last login timestamp
}
```

### Tokens Collection
```javascript
{
  _id: ObjectId,           // MongoDB generated ID
  token: String,           // JWT token string
  user_id: ObjectId,       // Reference to users collection
  expires_at: Date         // Token expiration (30 minutes from creation)
}
```

---

## Notes

- **Password**: Stored as bcrypt hash (never plain text)
- **Token Expiration**: 30 minutes from creation
- **Avatar Upload**: Optional, max 2MB, uploaded to Cloudinary
- **User Types**: `individual` or `business`
