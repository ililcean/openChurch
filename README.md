# Bulgaria Church Map 🇧🇬 ⛪

An interactive web platform connecting the Bulgarian Orthodox community by providing easy access to church locations and liturgy schedules across Bulgaria.

## Features

### For Users
- 🗺️ **Interactive Map** - Browse all churches in Bulgaria with an easy-to-use map interface
- 📍 **Church Information** - View detailed information about each church including liturgy times
- 👤 **User Accounts** - Register and login to manage your attendance
- ✅ **Attendance Tracking** - Mark your intention to attend liturgies and view your schedule
- 🌐 **Multilingual** - Full support for Bulgarian and English languages

### For Administrators
- 🔐 **Secure Admin Console** - Password-protected administrative interface
- ➕ **Church Management** - Add, edit, and remove church locations
- 📅 **Liturgy Schedules** - Configure three types of liturgy schedules:
  - Weekly recurring (e.g., "Every Sunday at 9:00 AM")
  - Special dates (e.g., "Christmas Eve 2026")
  - Monthly patterns (e.g., "First Saturday of each month")
- 🌍 **Bilingual Content** - Manage church information in both Bulgarian and English

## Tech Stack

**Frontend:**
- React 18+ with Vite
- React Leaflet (interactive maps)
- React Router v6 (routing)
- i18next (internationalization)
- Tailwind CSS (styling)

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- bcrypt (password security)

**Deployment:**
- Frontend: Vercel (free tier)
- Backend: Render (free tier)
- Database: MongoDB Atlas (512MB free tier)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/ChurchMap.git
cd ChurchMap
```

2. **Set up the backend**
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
PORT=5000
MONGODB_URI=mongodb+srv://your-mongodb-uri
JWT_SECRET=your-secret-key-here
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

3. **Set up the frontend**

Open a new terminal:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
ChurchMap/
├── frontend/          # React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API integration
│   │   ├── context/       # Global state
│   │   ├── hooks/         # Custom React hooks
│   │   └── i18n/          # Translations
│   └── package.json
│
├── backend/           # Express API
│   ├── src/
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API endpoints
│   │   ├── middleware/    # Express middleware
│   │   └── config/        # Configuration
│   └── package.json
│
├── docs/              # Project documentation
│   ├── projectOverview.md
│   ├── architecture.md
│   ├── api.md
│   └── adminGuide.md
│
└── README.md          # This file
```

## Documentation

- **[Project Overview](docs/projectOverview.md)** - Vision, scope, and features
- **[Architecture](docs/architecture.md)** - Technical design and patterns
- **[API Documentation](docs/api.md)** - Complete API reference
- **[Admin Guide](docs/adminGuide.md)** - How to manage churches and liturgies
- **[Active Context](docs/activeContext.md)** - Current development state (not in git)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Churches (Public + Admin)
- `GET /api/churches` - Get all churches
- `GET /api/churches/:id` - Get single church
- `POST /api/churches` - Create church (admin)
- `PUT /api/churches/:id` - Update church (admin)
- `DELETE /api/churches/:id` - Delete church (admin)

### Liturgies (Public + Admin)
- `GET /api/liturgies` - Get all liturgies
- `GET /api/liturgies/church/:churchId` - Get church liturgies
- `POST /api/liturgies` - Create liturgy (admin)
- `PUT /api/liturgies/:id` - Update liturgy (admin)
- `DELETE /api/liturgies/:id` - Delete liturgy (admin)

### Attendance (Authenticated Users)
- `GET /api/attendance/my` - Get my attendance records
- `POST /api/attendance` - Register attendance
- `DELETE /api/attendance/:id` - Cancel attendance

See [API Documentation](docs/api.md) for detailed request/response examples.

## Development Workflow

1. **Backend First** - Build and test API endpoints
2. **Test with Postman** - Verify all endpoints work correctly
3. **Frontend Components** - Build UI components incrementally
4. **Integration** - Connect frontend to backend API
5. **Testing** - Test user flows and edge cases

## Creating the First Admin User

**Option 1: Manual Database Insertion**
Connect to MongoDB and insert an admin user:
```javascript
db.users.insertOne({
  email: "admin@churchmap.bg",
  password: "$2b$10$...", // bcrypt hash of your password
  name: "Admin",
  role: "admin",
  createdAt: new Date()
})
```

**Option 2: Registration Endpoint**
Use the register endpoint, then manually update the role in MongoDB:
```javascript
db.users.updateOne(
  { email: "admin@churchmap.bg" },
  { $set: { role: "admin" } }
)
```

## Deployment

### Backend (Render)
1. Create new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `cd backend && npm install`
4. Set start command: `cd backend && npm start`
5. Add environment variables from `.env`

### Frontend (Vercel)
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the frontend directory
3. Follow the prompts to deploy
4. Set environment variable `VITE_API_URL` to your backend URL

### Database (MongoDB Atlas)
1. Create a free cluster on MongoDB Atlas
2. Add database user with read/write permissions
3. Whitelist IP addresses (or allow all for development)
4. Copy connection string to backend `.env`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Check the [documentation](docs/)
- Open an issue on GitHub
- Contact: support@churchmap.bg (TBD)

## Acknowledgments

- Bulgarian Orthodox Church for inspiration
- OpenStreetMap for free map tiles
- The open-source community

---

**Made with ❤️ for the Bulgarian Orthodox community**