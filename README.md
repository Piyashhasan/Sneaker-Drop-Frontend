# 🎨 Frontend Setup Guide

## Prerequisites

Make sure you have the following installed before getting started:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Git](https://git-scm.com/)
- Backend server running at **http://localhost:4000** (see backend README)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd <frontend-folder>
```

### 2. Install Dependencies

```bash
npm install / pnpm add
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root of the project and add the following:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 4. Start the Development Server

```bash
npm run dev
```

The app will be running at: **http://localhost:3000**
