# Suhani Blog – Developer Blogging Platform

A full-stack developer blogging platform inspired by Hashnode, built using the MERN stack. It allows developers to write, publish, explore, and interact with technical blogs.

## 🚀 Project Overview

Suhani Blog is a developer-focused blogging platform where users can create accounts, publish technical articles, explore blogs, follow authors, and interact with posts.

The platform provides a clean and responsive interface with features designed to improve the developer blogging experience.

## ✨ Features

### Authentication
- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Protected routes
- Persistent login sessions

### Blog Management
- Create, edit, and delete blog posts
- Save posts as drafts
- Publish blog posts
- Add tags to posts
- View individual blog details

### Explore & Feed
- Browse published blogs
- Search blog posts
- Explore trending tags
- Filter blogs by tags
- View author information

### User Profiles
- View author profiles
- Update profile information
- Follow and unfollow authors

### Engagement
- Like and unlike blog posts
- Add comments to blogs
- View notifications
- Mark notifications as read

### Additional Features
- Light and dark theme
- Responsive user interface
- Dashboard for managing posts
- Draft and published post management

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

**Development Tools**
- VS Code
- Postman
- Git

## 📁 Project Structure

```text
Suhani-Blog/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── server/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── package.json
│   └── ...
│
├── README.md
└── .gitignore
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Suhani-Blog
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend and backend will run on their configured local ports.

## 🔐 Environment Variables

For security reasons, environment files containing credentials are not included in this repository.

Create your own `.env` file using the example above and add your MongoDB connection string and JWT secret.

**Never share your actual credentials publicly.**

## 👩‍💻 Developer

**Suhani Soam**

MCA Student | Aspiring Full Stack Developer

Project: Suhani Blog – Developer Blogging Platform

---

## 📌 Project Purpose

This project was developed as a practical full-stack development project to demonstrate frontend development, backend API development, database integration, authentication, and CRUD operations using the MERN stack.