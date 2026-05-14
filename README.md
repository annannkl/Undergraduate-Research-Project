# PixelFlow — Full-Stack Video Streaming Platform

A research-driven full-stack video streaming web application built as part of an Undergraduate Research Project (BSc Computing, CLD6001).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Spring Boot (Java 17, Maven) |
| Frontend | React 19 (Vite) |
| Database | PostgreSQL |
| Security | Spring Security + BCrypt (session-based authentication) |
| Architecture | Three-tier: Controller → Service → Repository |
| Styling | Custom CSS |
| Tools | IntelliJ IDEA, VS Code, pgAdmin, Postman |

---

## Prerequisites

Make sure the following are installed before running the project:

- Java 17+
- Node.js (LTS version)
- PostgreSQL
- Maven

---

## Database Setup

1. Open pgAdmin
2. Create a new database called `minitube_db`
3. Create a role called `minitube_user` with a password
4. Tables are created automatically by Hibernate on first run (`ddl-auto=update`)

### Schema

| Table | Key Columns |
|---|---|
| `users` | id, username, email, password, role, created_at, updated_at |
| `videos` | id, title, description, video_url, channel, category, thumbnail_url, views, created_at, updated_at, user_id |
| `comments` | id, content, created_at, user_id, video_id |
| `likes` | id, liked_at, user_id, video_id |
| `bookmarks` | id, bookmarked_at, user_id, video_id |
| `watch_history` | id, watched_at, user_id, video_id |

---

## Environment Variables

Database credentials are externalised. Set them before running or the defaults will be used:

| Variable | Default | Description |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/minitube_db` | Database connection URL |
| `DB_USERNAME` | `minitube_user` | Database username |
| `DB_PASSWORD` | *(set your own)* | Database password |

PowerShell:
```powershell
$env:DB_PASSWORD="YourSecurePassword"
```

Bash:
```bash
export DB_PASSWORD="YourSecurePassword"
```

---

## How to Run

### Backend (Spring Boot)

```bash
cd Backend
mvnw spring-boot:run
```

Or open the `Backend` folder in IntelliJ IDEA and run `ProjectUndergraduateApplication.java`.

Backend runs on: `http://localhost:8080`

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

> Both must be running at the same time. Open `http://localhost:5173` in your browser.

---

## Default Accounts

| Username | Password | Role |
|---|---|---|
| `admin` | `Admin123!` | ADMIN |
| `anna` | `123` | USER |
| `kayla` | `test1234` | USER |

---

## Features

### Public (no login required)
- Browse paginated video feed (12 per page)
- Filter videos by category
- Watch videos (view count tracked automatically)
- Read comments and see like counts
- Search videos by title or description
- View user profiles and their uploaded videos

### Registered Users
- Like / unlike videos
- Bookmark videos to personal library
- Post and delete own comments (max 1000 characters)
- View and manage watch history
- Edit profile (email and password)

### Admin Only
- Upload videos with title, channel, category, description, and thumbnail
- Delete any video, user, or comment
- View dashboard statistics (total videos, users, comments, likes)

---

## API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/logout` | No | Logout |
| POST | `/login` | No | Spring Security login |
| GET | `/me` | Yes | Get current user |

### Videos
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/videos?page=0&size=12` | No | Paginated video feed |
| GET | `/api/videos/{id}` | No | Single video |
| POST | `/api/videos` | Yes | Create video metadata |
| GET | `/api/videos/my` | Yes | Current user's videos |
| POST | `/api/videos/{id}/view` | No | Increment view count |
| GET | `/api/videos/search?query=` | No | Search videos |
| GET | `/api/videos/category/{name}` | No | Filter by category |
| GET | `/api/videos/categories` | No | List categories |

### Comments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/comments/{videoId}` | No | Get comments |
| POST | `/api/comments/{videoId}` | Yes | Post comment |
| DELETE | `/api/comments/{id}/delete` | Yes | Delete own comment |

### Likes
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/likes/{videoId}` | Yes | Toggle like |
| GET | `/api/likes/{videoId}` | No | Like count and status |

### Bookmarks
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/bookmarks` | Yes | Get bookmarks |
| POST | `/api/bookmarks?videoId={id}` | Yes | Add bookmark |
| DELETE | `/api/bookmarks/{id}` | Yes | Remove bookmark |

### Watch History
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/history/{videoId}` | Yes | Add to history |
| GET | `/api/history` | Yes | Get history |
| DELETE | `/api/history/{id}` | Yes | Remove entry |

### Users
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/users/{id}` | No | Get user profile |
| GET | `/api/users/{id}/videos` | No | User's videos |
| PUT | `/api/users/me` | Yes | Update own profile |

### Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/stats` | ADMIN | Dashboard stats |
| GET | `/api/admin/users` | ADMIN | All users |
| GET | `/api/admin/videos` | ADMIN | All videos |
| DELETE | `/api/admin/users/{id}` | ADMIN | Delete user |
| DELETE | `/api/admin/videos/{id}` | ADMIN | Delete video |
| DELETE | `/api/admin/comments/{id}` | ADMIN | Delete comment |

---

## Security

| Measure | Detail |
|---|---|
| Password hashing | BCrypt via Spring Security |
| Authentication | Session-based (Spring Security form login) |
| Authorisation | Role-based access control (USER / ADMIN) |
| Credential storage | Environment variables |
| File upload | MIME type whitelist + 100MB size limit |
| Filename safety | UUID-generated filenames (prevents path traversal) |
| Input validation | Server-side on registration, comments, and uploads |
| Error responses | Stack traces hidden from client |
| CORS | Restricted to `http://localhost:5173` |
| Ownership checks | Users can only modify their own data |

---

## Validation Rules

| Field | Rules |
|---|---|
| Username | 3–30 characters, must be unique |
| Email | Valid format (regex validated) |
| Password | Minimum 6 characters, must contain a letter and a number |
| Comment | Not empty, max 1000 characters |
| Video file | MP4, WebM, OGG, MOV — max 100MB |
| Image file | JPEG, PNG, GIF, WebP — max 100MB |

---

## Video Categories

`Entertainment` `Education` `Gaming` `Music` `Sports` `News` `Technology` `Travel` `Food` `Other`

---

## Known Harmless Errors

| Error | Cause |
|---|---|
| `ClientAbortException` | Browser navigated away mid-stream — normal behaviour |
| `HttpMessageNotWritableException` | Content-type conflict in GlobalExceptionHandler during video streaming — does not affect functionality |
| Spring auto-config negative matches | Custom SecurityConfig overrides defaults — expected |

---

## Project Info

| | |
|---|---|
| Module | Undergraduate Research Project (CLD6001) |
| Degree | BSc (Hons) Computing |
| Student | Tzavara Anna |
| Student ID | 2331875 |
| Submission | May 2026 |
