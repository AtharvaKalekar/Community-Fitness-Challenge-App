# FitTogether Challenge - Community Fitness App

A full-stack MERN application for community fitness challenges where users can join challenges, track progress, compete with friends, and earn badges.

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas
- **Authentication**: JWT + bcryptjs

## 📁 Project Structure

```
Community Fitness Challenge App/
├── backend/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # Request handlers
│   ├── routes/          # API routes
│   ├── models/          # Mongoose schemas
│   ├── middleware/      # Custom middleware (auth, validation)
│   ├── server.js        # Express server entry point
│   ├── .env             # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/  # Reusable UI components
    │   ├── pages/       # Page components
    │   ├── context/     # React Context providers
    │   ├── hooks/       # Custom React hooks
    │   ├── utils/       # Utility functions
    │   └── App.jsx      # Main app component
    ├── vite.config.js   # Vite configuration
    └── package.json
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   - Open `.env` file
   - Replace `<YOUR_MONGODB_ATLAS_URI_HERE>` with your MongoDB Atlas connection string
   - Update `JWT_SECRET` with a secure random string

4. Start the development server:
   ```bash
   npm run dev
   ```

   The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`

## 🔧 Environment Variables

Create a `.env` file in the `backend` directory with:

```env
PORT=5000
MONGO_URI=<your_mongodb_atlas_connection_string>
JWT_SECRET=<your_secure_secret_key>
```

## 📝 Available Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Frontend
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🌟 Features

### 🔐 Authentication & Security
- Secure User Registration & Login
- JWT-based authentication
- Password hashing with bcrypt
- Protected routes using custom middleware

### 🏆 Fitness Challenges
- Browse active community challenges
- Join challenge with one click
- Track participation counts
- View challenge details and rules

### 📊 Progress Tracking
- Log daily activity (steps, distance, or calories)
- Visualize progress with dynamic progress bars
- View daily log history
- Track completion percentage and streaks
- Edit existing logs

### 🥇 Competitive Leaderboard
- Real-time ranking per challenge
- Medal system for top 3 participants (🥇🥈🥉)
- Highlighted user position
- Compare stats with other participants

### 🎖️ Gamification (Badges)
- **Automatic Awards**: Badges earned for streaks, consistency, and milestones
- **Categories**: Streak, Consistency, Milestone, Special
- **Rarity System**: Common, Rare, Epic, Legendary
- **Profile Showcase**: View all earned badges

### 💬 Social Community
- **Discussion Board**: Chat within each challenge
- **Reactions**: Cheer (🎉), Fire (🔥), Love (❤️), Thumbs Up (👍)
- **Time-aware**: "Just now", "5m ago" timestamps
- **Moderation**: Users can manage their own comments

### 🛡️ Admin Panel
- **Dashboard**: System-wide statistics and metrics
- **User Management**: View all registered users
- **Content Moderation**: Remove inappropriate comments
- **Access Control**: Role-based access (admin/user)

## 📦 Dependencies

### Backend
- express - Web framework
- mongoose - MongoDB ODM
- cors - Cross-origin resource sharing
- dotenv - Environment variables
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- nodemon - Development auto-reload

### Frontend
- react - UI library
- react-router-dom - Routing
- axios - HTTP client
- vite - Build tool

## 🚦 API Health Check

Once the backend is running, test the API:

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "FitTogether API is running",
  "timestamp": "2025-12-10T06:21:53.000Z"
}
```

## 👨‍💻 Development Workflow

1. Start backend server: `cd backend && npm run dev`
2. Start frontend server: `cd frontend && npm run dev`
3. Access the app at `http://localhost:5173`
4. API requests to `/api/*` are automatically proxied to `http://localhost:5000`

## 📄 License

MIT
