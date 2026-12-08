# Chat Application

A real-time-style chat application built with **FastAPI, React, and MySQL**. It allows users to communicate through private direct messages and group channels.

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Direct messaging between users
- Group channel creation
- Invite users to channels
- Accept and reject invitations
- View channel members
- Unread message notifications
- Delete direct chats for yourself
- Clear direct and channel messages
- Delete individual messages for yourself or everyone
- Permanently delete channels

## Technologies Used

### Backend
- Python
- FastAPI
- SQLAlchemy
- MySQL
- JWT Authentication

### Frontend
- React
- JavaScript
- CSS
- Vite

### Database
- MySQL

## Project Structure

```text
Chat-Application/
│
├── Backend/
│   ├── auth.py
│   ├── config.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── security.py
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Chat.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── Database/
│   └── chat_application.sql
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/abdulahad443322/Chat_Application.git
cd YOUR_REPOSITORY
```

### 2. Setup the Database

1. Open MySQL.
2. Create a database named `chat_application`.
3. Import `Database/chat_application.sql`.

### 3. Setup the Backend

Open a terminal:

```bash
cd Backend
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install fastapi uvicorn sqlalchemy pymysql python-jose passlib bcrypt python-multipart
```

Configure your database connection and JWT secret in the backend configuration files.

Start the backend:

```bash
uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Setup the Frontend

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## How to Use

1. Register a new account.
2. Log in to the application.
3. Select a user to start a direct conversation.
4. Create a channel for group conversations.
5. Invite other users to join your channel.
6. Send and receive messages.

## Author

Developed as a learning project to practice full-stack web development using FastAPI, React, and MySQL.