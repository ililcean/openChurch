# Architecture

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 18+ | UI framework |
| | Vite | Build tool (faster than CRA) |
| | React Leaflet | Interactive map integration |
| | React Router v6 | Client-side routing |
| | i18next | Internationalization (BG/EN) |
| | Axios | HTTP client for API calls |
| | Tailwind CSS | Utility-first styling |
| **Backend** | Node.js + Express | REST API server |
| | MongoDB | NoSQL database |
| | Mongoose | MongoDB ODM |
| | JWT (jsonwebtoken) | Authentication tokens |
| | bcrypt | Password hashing |
| | express-validator | Input validation |
| | cors | Cross-origin resource sharing |
| **Deployment** | Vercel | Frontend hosting (free) |
| | Render | Backend hosting (free tier) |
| | MongoDB Atlas | Database hosting (512MB free) |

## System Architecture

### Architecture Pattern
**Separated Frontend/Backend** - Independent deployment and scaling with clear separation of concerns.

```
┌─────────────────┐
│   User Browser  │
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│  React Frontend │ (Vercel)
│  - User View    │
│  - Admin Console│
│  - Auth UI      │
└────────┬────────┘
         │ REST API
         │ (JWT Auth)
         ▼
┌─────────────────┐
│  Express API    │ (Render)
│  - Auth Routes  │
│  - Church CRUD  │
│  - Liturgy CRUD │
│  - Attendance   │
└────────┬────────┘
         │ Mongoose
         ▼
┌─────────────────┐
│  MongoDB Atlas  │
│  - Churches     │
│  - Users        │
│  - Liturgies    │
│  - Attendance   │
└─────────────────┘
```

## Design Patterns

### Frontend Patterns
- **Component-Based Architecture** - Reusable UI components
- **Context API** - Global state management (AuthContext)
- **Protected Routes** - Route guards for authenticated/admin pages
- **Container/Presenter Pattern** - Separation of logic and presentation
- **Custom Hooks** - Reusable logic (useAuth, useMap, etc.)

### Backend Patterns
- **MVC Pattern** - Models, Routes (Controllers), Views (JSON)
- **Middleware Pattern** - Authentication, validation, error handling
- **Repository Pattern** - Database operations abstracted in models
- **Role-Based Access Control (RBAC)** - User vs Admin permissions

## Directory Structure

```
/ChurchMap
├── /frontend                      # React application
│   ├── /public                   # Static assets
│   ├── /src
│   │   ├── /components           # Reusable UI components
│   │   │   ├── /Map
│   │   │   │   ├── ChurchMap.jsx           # Main map component
│   │   │   │   ├── ChurchMarker.jsx        # Individual church pin
│   │   │   │   └── ChurchPopover.jsx       # Liturgy info popup
│   │   │   ├── /Auth
│   │   │   │   ├── Login.jsx               # Login form
│   │   │   │   └── Register.jsx            # Registration form
│   │   │   ├── /Admin
│   │   │   │   ├── AdminDashboard.jsx      # Admin home
│   │   │   │   ├── ChurchForm.jsx          # Add/edit church
│   │   │   │   ├── LiturgyForm.jsx         # Add/edit liturgy
│   │   │   │   └── ChurchList.jsx          # Church management list
│   │   │   ├── /User
│   │   │   │   ├── Profile.jsx             # User profile
│   │   │   │   └── AttendanceList.jsx      # User's attendance
│   │   │   └── /Layout
│   │   │       ├── Header.jsx              # Top navigation
│   │   │       ├── Footer.jsx              # Footer
│   │   │       └── LanguageSwitcher.jsx    # BG/EN toggle
│   │   ├── /pages                # Page components
│   │   │   ├── Home.jsx                    # User view with map
│   │   │   ├── AdminConsole.jsx            # Admin-only page
│   │   │   ├── ProfilePage.jsx             # User profile page
│   │   │   └── ChurchDetailPage.jsx        # Church detail view
│   │   ├── /services             # API integration
│   │   │   └── api.js                      # Axios instance + methods
│   │   ├── /context              # Global state
│   │   │   └── AuthContext.jsx             # Auth state management
│   │   ├── /hooks                # Custom hooks
│   │   │   ├── useAuth.js                  # Authentication hook
│   │   │   └── useMap.js                   # Map interaction hook
│   │   ├── /i18n                 # Internationalization
│   │   │   ├── index.js                    # i18next config
│   │   │   ├── bg.json                     # Bulgarian translations
│   │   │   └── en.json                     # English translations
│   │   ├── /utils                # Utility functions
│   │   │   └── validators.js               # Form validation
│   │   ├── App.jsx               # Root component
│   │   └── main.jsx              # Entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
│
├── /backend                       # Express API
│   ├── /src
│   │   ├── /models               # Mongoose models
│   │   │   ├── Church.js                   # Church schema
│   │   │   ├── User.js                     # User schema
│   │   │   ├── Liturgy.js                  # Liturgy schema
│   │   │   └── Attendance.js               # Attendance schema
│   │   ├── /routes               # API endpoints
│   │   │   ├── auth.js                     # POST /auth/register, /auth/login
│   │   │   ├── churches.js                 # CRUD /churches
│   │   │   ├── liturgies.js                # CRUD /liturgies
│   │   │   └── attendance.js               # POST /attendance
│   │   ├── /middleware           # Express middleware
│   │   │   ├── auth.js                     # JWT verification
│   │   │   ├── admin.js                    # Admin role check
│   │   │   └── errorHandler.js             # Error handling
│   │   ├── /config               # Configuration
│   │   │   └── database.js                 # MongoDB connection
│   │   └── server.js             # Express app entry
│   ├── package.json
│   └── .env.example
│
├── /docs                          # Project documentation
│   ├── projectOverview.md        # Vision and scope
│   ├── architecture.md           # This file
│   ├── activeContext.md          # Current work state
│   ├── api.md                    # API documentation
│   └── adminGuide.md             # How to add churches
│
├── .gitignore
└── README.md
```

## Database Schema

### Churches Collection
```javascript
{
  _id: ObjectId,
  name: {
    bg: String,        // Bulgarian name
    en: String         // English name
  },
  location: {
    lat: Number,       // Latitude (e.g., 42.6977)
    lng: Number        // Longitude (e.g., 23.3219)
  },
  address: {
    bg: String,        // Bulgarian address
    en: String         // English address
  },
  description: {
    bg: String,        // Bulgarian description
    en: String         // English description
  },
  denomination: String, // e.g., "Bulgarian Orthodox"
  imageUrl: String,     // Optional church image
  createdAt: Date,
  updatedAt: Date
}
```

### Liturgies Collection
```javascript
{
  _id: ObjectId,
  churchId: ObjectId,   // Reference to Church
  type: String,         // "weekly" | "special" | "recurring"
  
  // For weekly recurring liturgies
  dayOfWeek: Number,    // 0=Sunday, 1=Monday, ..., 6=Saturday
  time: String,         // "09:00", "18:00"
  
  // For special date liturgies
  specialDate: Date,    // Specific date (e.g., 2026-12-24)
  
  // For monthly recurring liturgies
  recurringPattern: String, // "first-saturday", "last-sunday", etc.
  
  liturgyType: {
    bg: String,         // "Божествена Литургия"
    en: String          // "Divine Liturgy"
  },
  description: {
    bg: String,
    en: String
  },
  createdAt: Date
}
```

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String,        // Unique, used for login
  password: String,     // Bcrypt hashed
  name: String,         // Display name
  role: String,         // "user" | "admin"
  createdAt: Date,
  updatedAt: Date
}
```

### Attendance Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,     // Reference to User
  liturgyId: ObjectId,  // Reference to Liturgy
  churchId: ObjectId,   // Reference to Church (denormalized)
  attendanceDate: Date, // When user plans to attend
  status: String,       // "attending" | "attended" | "cancelled"
  createdAt: Date
}
```

## Authentication Flow

### User Registration/Login
1. User submits email + password
2. Backend validates input
3. Password hashed with bcrypt (registration only)
4. JWT token generated (24h expiry)
5. Token sent to frontend
6. Frontend stores token in localStorage
7. Token included in Authorization header for protected routes

### Admin Access
- Admin users have `role: "admin"` in database
- Protected routes check JWT + admin role
- Admin console only accessible to admin users

## API Design

### RESTful Principles
- Resource-based URLs (`/api/churches`, `/api/liturgies`)
- HTTP methods: GET, POST, PUT, DELETE
- JSON request/response bodies
- Proper HTTP status codes (200, 201, 400, 401, 403, 404, 500)

### Authentication
- JWT in `Authorization: Bearer <token>` header
- Public routes: GET churches, GET liturgies
- User routes: POST attendance, GET my attendance
- Admin routes: POST/PUT/DELETE churches and liturgies

## Security Considerations

1. **Password Security** - Bcrypt hashing with salt rounds
2. **JWT Tokens** - 24-hour expiry, refresh strategy optional
3. **CORS** - Configured for frontend domain only
4. **Input Validation** - express-validator on all inputs
5. **Environment Variables** - Secrets in .env files (not committed)
6. **Rate Limiting** - Optional: express-rate-limit for API protection
7. **HTTPS** - Enforced in production (Vercel/Render default)

## Technical Constraints

1. **Free Tier Limitations:**
   - MongoDB Atlas: 512MB storage
   - Render: Apps sleep after 15 min inactivity
   - Vercel: Bandwidth limits on free tier

2. **Browser Compatibility:**
   - Modern browsers only (Chrome, Firefox, Safari, Edge)
   - ES6+ JavaScript required

3. **Map Limitations:**
   - Leaflet is free but requires tile server (OpenStreetMap)
   - Limited customization vs paid Mapbox

4. **Character Limits:**
   - Bilingual fields double storage requirements
   - Consider field length limits for descriptions

## Performance Considerations

1. **Database Indexing:**
   - Index on `email` (unique) for users
   - Geospatial index on church locations (future enhancement)
   - Index on `churchId` for liturgies

2. **API Optimization:**
   - Pagination for church lists (if >100 churches)
   - Populate only necessary fields in queries
   - Cache frequently accessed data (future)

3. **Frontend Optimization:**
   - Lazy loading for admin components
   - Map marker clustering (if >50 churches)
   - Image optimization for church photos

## Deployment Architecture

### Development
- Frontend: `npm run dev` (localhost:5173)
- Backend: `npm run dev` (localhost:5000)
- Database: MongoDB Atlas (shared across envs)

### Production
- Frontend: Vercel (automatic HTTPS, CDN)
- Backend: Render (automatic HTTPS, health checks)
- Database: MongoDB Atlas (production cluster)

### Environment Variables

**Frontend (.env):**
```
VITE_API_URL=http://localhost:5000/api  # Dev
VITE_API_URL=https://api.churchmap.bg   # Prod
```

**Backend (.env):**
```
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=random_secure_secret
NODE_ENV=development|production
FRONTEND_URL=http://localhost:5173      # For CORS
```

## Future Enhancements (Out of Scope Phase 1)

1. **Real-time features** - WebSocket for live attendance updates
2. **Email notifications** - Remind users of upcoming liturgies
3. **Mobile apps** - React Native for iOS/Android
4. **Image upload** - Direct upload vs URL-only
5. **Geolocation** - "Find nearest church" feature
6. **Social features** - Church reviews, photo galleries
7. **Analytics dashboard** - Admin statistics and insights
8. **Multi-language expansion** - Add more languages beyond BG/EN