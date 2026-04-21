# API Documentation

Base URL (Development): `http://localhost:5000/api`
Base URL (Production): `https://api.churchmap.bg/api` (TBD)

## Authentication

All authenticated requests require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

Token expiry: 24 hours

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint:** `POST /auth/register`

**Access:** Public

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Validation:**
- `email`: Valid email format, unique
- `password`: Minimum 6 characters
- `name`: 2-50 characters

**Success Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Validation errors
- `409 Conflict` - Email already exists

---

### Login

Authenticate a user and receive JWT token.

**Endpoint:** `POST /auth/login`

**Access:** Public

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid credentials
- `401 Unauthorized` - Wrong email or password

---

### Get Current User

Retrieve information about the authenticated user.

**Endpoint:** `GET /auth/me`

**Access:** Authenticated users

**Headers:** Authorization token required

**Success Response (200 OK):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "user"
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token

---

## Church Endpoints

### Get All Churches

Retrieve list of all churches.

**Endpoint:** `GET /churches`

**Access:** Public

**Query Parameters:**
- `limit` (optional): Number of results (default: 100)
- `page` (optional): Page number for pagination (default: 1)

**Success Response (200 OK):**
```json
{
  "churches": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": {
        "bg": "Света София",
        "en": "Saint Sofia"
      },
      "location": {
        "lat": 42.6977,
        "lng": 23.3219
      },
      "address": {
        "bg": "пл. Александър Батенберг, София",
        "en": "Alexander Battenberg Square, Sofia"
      },
      "description": {
        "bg": "Древна църква в центъра на София",
        "en": "Ancient church in the center of Sofia"
      },
      "denomination": "Bulgarian Orthodox",
      "imageUrl": "https://example.com/image.jpg",
      "createdAt": "2026-02-16T13:00:00.000Z",
      "updatedAt": "2026-02-16T13:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 100,
    "pages": 1
  }
}
```

---

### Get Single Church

Retrieve details of a specific church.

**Endpoint:** `GET /churches/:id`

**Access:** Public

**Success Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": {
    "bg": "Света София",
    "en": "Saint Sofia"
  },
  "location": {
    "lat": 42.6977,
    "lng": 23.3219
  },
  "address": {
    "bg": "пл. Александър Батенберг, София",
    "en": "Alexander Battenberg Square, Sofia"
  },
  "description": {
    "bg": "Древна църква в центъра на София",
    "en": "Ancient church in the center of Sofia"
  },
  "denomination": "Bulgarian Orthodox",
  "imageUrl": "https://example.com/image.jpg",
  "createdAt": "2026-02-16T13:00:00.000Z",
  "updatedAt": "2026-02-16T13:00:00.000Z"
}
```

**Error Responses:**
- `404 Not Found` - Church ID does not exist

---

### Create Church

Add a new church to the database.

**Endpoint:** `POST /churches`

**Access:** Admin only

**Headers:** Authorization token required (admin role)

**Request Body:**
```json
{
  "name": {
    "bg": "Света София",
    "en": "Saint Sofia"
  },
  "location": {
    "lat": 42.6977,
    "lng": 23.3219
  },
  "address": {
    "bg": "пл. Александър Батенберг, София",
    "en": "Alexander Battenberg Square, Sofia"
  },
  "description": {
    "bg": "Древна църква в центъра на София",
    "en": "Ancient church in the center of Sofia"
  },
  "denomination": "Bulgarian Orthodox",
  "imageUrl": "https://example.com/image.jpg"
}
```

**Validation:**
- `name.bg`, `name.en`: Required, 2-100 characters
- `location.lat`: Required, number between -90 and 90
- `location.lng`: Required, number between -180 and 180
- `address.bg`, `address.en`: Required, 5-200 characters
- `description.bg`, `description.en`: Optional, max 1000 characters
- `denomination`: Required, string
- `imageUrl`: Optional, valid URL

**Success Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": {
    "bg": "Света София",
    "en": "Saint Sofia"
  },
  "location": {
    "lat": 42.6977,
    "lng": 23.3219
  },
  "address": {
    "bg": "пл. Александър Батенберг, София",
    "en": "Alexander Battenberg Square, Sofia"
  },
  "description": {
    "bg": "Древна църква в центъра на София",
    "en": "Ancient church in the center of Sofia"
  },
  "denomination": "Bulgarian Orthodox",
  "imageUrl": "https://example.com/image.jpg",
  "createdAt": "2026-02-16T13:00:00.000Z",
  "updatedAt": "2026-02-16T13:00:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request` - Validation errors
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - User is not admin

---

### Update Church

Update an existing church.

**Endpoint:** `PUT /churches/:id`

**Access:** Admin only

**Headers:** Authorization token required (admin role)

**Request Body:** Same as Create Church (all fields optional)

**Success Response (200 OK):** Updated church object

**Error Responses:**
- `400 Bad Request` - Validation errors
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - User is not admin
- `404 Not Found` - Church ID does not exist

---

### Delete Church

Remove a church from the database.

**Endpoint:** `DELETE /churches/:id`

**Access:** Admin only

**Headers:** Authorization token required (admin role)

**Success Response (200 OK):**
```json
{
  "message": "Church deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - User is not admin
- `404 Not Found` - Church ID does not exist

---

## Liturgy Endpoints

### Get All Liturgies

Retrieve all liturgy schedules.

**Endpoint:** `GET /liturgies`

**Access:** Public

**Query Parameters:**
- `churchId` (optional): Filter by church ID
- `type` (optional): Filter by type (`weekly`, `special`, `recurring`)

**Success Response (200 OK):**
```json
{
  "liturgies": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "churchId": "507f1f77bcf86cd799439011",
      "type": "weekly",
      "dayOfWeek": 0,
      "time": "09:00",
      "liturgyType": {
        "bg": "Божествена Литургия",
        "en": "Divine Liturgy"
      },
      "description": {
        "bg": "Неделна служба",
        "en": "Sunday service"
      },
      "createdAt": "2026-02-16T13:00:00.000Z"
    }
  ]
}
```

---

### Get Liturgies for Church

Retrieve all liturgies for a specific church.

**Endpoint:** `GET /liturgies/church/:churchId`

**Access:** Public

**Success Response (200 OK):**
```json
{
  "liturgies": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "churchId": "507f1f77bcf86cd799439011",
      "type": "weekly",
      "dayOfWeek": 0,
      "time": "09:00",
      "liturgyType": {
        "bg": "Божествена Литургия",
        "en": "Divine Liturgy"
      },
      "description": {
        "bg": "Неделна служба",
        "en": "Sunday service"
      },
      "createdAt": "2026-02-16T13:00:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "churchId": "507f1f77bcf86cd799439011",
      "type": "special",
      "specialDate": "2026-12-24T18:00:00.000Z",
      "liturgyType": {
        "bg": "Коледна вечерня",
        "en": "Christmas Eve Vespers"
      },
      "description": {
        "bg": "Специална празнична служба",
        "en": "Special holiday service"
      },
      "createdAt": "2026-02-16T13:00:00.000Z"
    }
  ]
}
```

**Error Responses:**
- `404 Not Found` - Church ID does not exist

---

### Create Liturgy

Add a new liturgy schedule.

**Endpoint:** `POST /liturgies`

**Access:** Admin only

**Headers:** Authorization token required (admin role)

**Request Body (Weekly):**
```json
{
  "churchId": "507f1f77bcf86cd799439011",
  "type": "weekly",
  "dayOfWeek": 0,
  "time": "09:00",
  "liturgyType": {
    "bg": "Божествена Литургия",
    "en": "Divine Liturgy"
  },
  "description": {
    "bg": "Неделна служба",
    "en": "Sunday service"
  }
}
```

**Request Body (Special Date):**
```json
{
  "churchId": "507f1f77bcf86cd799439011",
  "type": "special",
  "specialDate": "2026-12-24T18:00:00.000Z",
  "liturgyType": {
    "bg": "Коледна вечерня",
    "en": "Christmas Eve Vespers"
  },
  "description": {
    "bg": "Специална празнична служба",
    "en": "Special holiday service"
  }
}
```

**Request Body (Recurring):**
```json
{
  "churchId": "507f1f77bcf86cd799439011",
  "type": "recurring",
  "recurringPattern": "first-saturday",
  "time": "09:00",
  "liturgyType": {
    "bg": "Панихида",
    "en": "Memorial Service"
  },
  "description": {
    "bg": "Първа събота на месеца",
    "en": "First Saturday of the month"
  }
}
```

**Validation:**
- `churchId`: Required, valid ObjectId
- `type`: Required, one of: `weekly`, `special`, `recurring`
- For `weekly`: `dayOfWeek` (0-6) and `time` required
- For `special`: `specialDate` (ISO date) required
- For `recurring`: `recurringPattern` and `time` required
- `liturgyType.bg`, `liturgyType.en`: Required
- `description`: Optional

**Success Response (201 Created):** Created liturgy object

**Error Responses:**
- `400 Bad Request` - Validation errors
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - User is not admin
- `404 Not Found` - Church ID does not exist

---

### Update Liturgy

Update an existing liturgy schedule.

**Endpoint:** `PUT /liturgies/:id`

**Access:** Admin only

**Headers:** Authorization token required (admin role)

**Request Body:** Same as Create Liturgy (all fields optional)

**Success Response (200 OK):** Updated liturgy object

**Error Responses:**
- `400 Bad Request` - Validation errors
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - User is not admin
- `404 Not Found` - Liturgy ID does not exist

---

### Delete Liturgy

Remove a liturgy schedule.

**Endpoint:** `DELETE /liturgies/:id`

**Access:** Admin only

**Headers:** Authorization token required (admin role)

**Success Response (200 OK):**
```json
{
  "message": "Liturgy deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - User is not admin
- `404 Not Found` - Liturgy ID does not exist

---

## Attendance Endpoints

### Get My Attendance

Retrieve the authenticated user's attendance records.

**Endpoint:** `GET /attendance/my`

**Access:** Authenticated users

**Headers:** Authorization token required

**Query Parameters:**
- `status` (optional): Filter by status (`attending`, `attended`, `cancelled`)
- `upcoming` (optional): If `true`, only show future attendances

**Success Response (200 OK):**
```json
{
  "attendance": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "userId": "507f1f77bcf86cd799439010",
      "liturgyId": "507f1f77bcf86cd799439012",
      "churchId": "507f1f77bcf86cd799439011",
      "attendanceDate": "2026-02-23T09:00:00.000Z",
      "status": "attending",
      "createdAt": "2026-02-16T13:00:00.000Z",
      "church": {
        "name": {
          "bg": "Света София",
          "en": "Saint Sofia"
        }
      },
      "liturgy": {
        "type": "weekly",
        "dayOfWeek": 0,
        "time": "09:00",
        "liturgyType": {
          "bg": "Божествена Литургия",
          "en": "Divine Liturgy"
        }
      }
    }
  ]
}
```

---

### Register Attendance

Mark intention to attend a liturgy.

**Endpoint:** `POST /attendance`

**Access:** Authenticated users

**Headers:** Authorization token required

**Request Body:**
```json
{
  "liturgyId": "507f1f77bcf86cd799439012",
  "attendanceDate": "2026-02-23T09:00:00.000Z"
}
```

**Validation:**
- `liturgyId`: Required, valid ObjectId
- `attendanceDate`: Required, ISO date (must be in the future)

**Success Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "userId": "507f1f77bcf86cd799439010",
  "liturgyId": "507f1f77bcf86cd799439012",
  "churchId": "507f1f77bcf86cd799439011",
  "attendanceDate": "2026-02-23T09:00:00.000Z",
  "status": "attending",
  "createdAt": "2026-02-16T13:00:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request` - Validation errors or past date
- `401 Unauthorized` - Missing or invalid token
- `404 Not Found` - Liturgy ID does not exist
- `409 Conflict` - Already registered for this liturgy/date

---

### Cancel Attendance

Cancel an attendance registration.

**Endpoint:** `DELETE /attendance/:id`

**Access:** Authenticated users (own records only)

**Headers:** Authorization token required

**Success Response (200 OK):**
```json
{
  "message": "Attendance cancelled successfully"
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Not your attendance record
- `404 Not Found` - Attendance ID does not exist

---

## Error Response Format

All error responses follow this format:

```json
{
  "error": "Error message here",
  "details": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

The `details` array is only present for validation errors (400 Bad Request).

---

## Rate Limiting

(Optional future enhancement)

All endpoints are rate-limited to:
- 100 requests per 15 minutes per IP address
- Authenticated endpoints: 200 requests per 15 minutes

Rate limit exceeded response (429 Too Many Requests):
```json
{
  "error": "Too many requests, please try again later."
}