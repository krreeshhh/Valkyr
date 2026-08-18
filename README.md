# CampusOS – Smart Campus Event Management Platform

CampusOS is a next-generation platform for campus event lifecycles, featuring AI-powered planning, real-time analytics, gamification, and automated certificates.

## 🚀 Teck Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, TailwindCSS, Framer Motion, Chart.js
- **Backend**: Next.js API Routes (Serverless)
- **Database + Auth**: Supabase PostgreSQL / Auth
- **AI**: Google Gemini Pro API
- **Utilities**: QR Code generation, jsPDF for Certificates

## ✨ Key Features

### For Participants
- **Smart Dashboard**: Personalized view of points, badges, and upcoming events.
- **Event Discovery**: Search and register for campus activities with AI recommendations.
- **Pass Wallet**: Digital tickets with QR codes for fast entry.
- **Gamification**: Earn points, unlock badges, and compete on the campus-wide leaderboard.
- **Certificates**: Automatically generate and download PDF certificates for completed events.
- **Campus Bot**: AI assistant for platform help and event info.

### For Organizers
- **Event Hub**: Centralized management with real-time registration tracking.
- **AI Event Planner**: Generate schedules, task lists, and volunteer roles automatically using Gemini.
- **Attendance Console**: Scan QR codes to verify attendees and track live counts.
- **Advanced Analytics**: Interactive charts showing growth, distribution, and engagement metrics.
- **AI Insights**: Predictive demand forecasting and sentiment analysis of feedback.
- **Volunteer Management**: Assign tasks and track completion status.

## 🛠️ Getting Started

### 1. Prerequisites
- Node.js 18.x or higher
- Supabase Account
- Google Gemini API Key

### 2. Installation
```bash
npm install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Database Setup
Run the SQL script found in `supabase/schema.sql` in your Supabase SQL Editor to create the necessary tables and triggers.

### 5. Start the App
```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## 🎨 Design System
- **Background**: #0f172a (Deep Space)
- **Accent**: #6366f1 (Indigo Glow)
- **Secondary**: #22d3ee (Cyan Beam)
- **Aesthetic**: Glassmorphism with 24px curved corners and smooth Framer Motion transitions.

---
Built with ❤️ by Antigravity for Campus Innovation.
