# Job Portal Website

A full-stack job portal application connecting job seekers with employers. Built with React, FastAPI, MongoDB, and Cloudinary.

## Features

- **User Authentication**: Register and login as Job Seeker or Employer
- **Job Listings**: Browse, search, and filter jobs by location, type, salary, and remote options
- **Job Applications**: Apply for jobs with resume upload and cover letter
- **Employer Dashboard**: Post, edit, delete jobs, and manage applications
- **Job Seeker Dashboard**: Track application status and view applied jobs
- **Resume Upload**: Secure file storage using Cloudinary
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Technologies Used

### Frontend
- React 18
- React Router DOM
- Axios
- CSS3

### Backend
- FastAPI
- Python-jose (JWT)
- Passlib (bcrypt)
- Motor (MongoDB async driver)
- Cloudinary SDK

### Database
- MongoDB Atlas

## Project Structure

```
job-portal/
├── client/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── JobCard.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── JobDetail.jsx
│   ├── dashboard/
│   │   ├── EmployerDashboard.jsx
│   │   └── SeekerDashboard.jsx
│   ├── services/
│   │   ├── api.js
│   │   └── auth.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   ├── index.css
│   ├── package.json
│   └── public/
│       └── index.html
├── server/
│   ├── routes/
│   │   ├── auth.py
│   │   ├── jobs.py
│   │   ├── applications.py
│   │   └── upload.py
│   ├── controllers/
│   │   ├── auth_controller.py
│   │   ├── job_controller.py
│   │   └── application_controller.py
│   ├── models/
│   │   ├── user.py
│   │   ├── job.py
│   │   └── application.py
│   ├── middleware/
│   │   └── auth.py
│   ├── uploads/
│   ├── database.py
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- Python (v3.8 or higher)
- MongoDB Atlas account
- Cloudinary account

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create a `.env` file in the server directory:
```bash
cp .env.example .env
```

6. Update `.env` with your credentials:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jobportal
JWT_SECRET=your-secret-key-here
JWT_ALGORITHM=HS256
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

7. Start the backend server:
```bash
python main.py
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the client directory:
```env
REACT_APP_API_URL=http://localhost:8000
```

4. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Jobs
- `GET /api/jobs/` - Get all jobs with filters
- `GET /api/jobs/{id}` - Get job by ID
- `POST /api/jobs/` - Create new job (Employer only)
- `PUT /api/jobs/{id}` - Update job (Employer only)
- `DELETE /api/jobs/{id}` - Delete job (Employer only)
- `GET /api/jobs/employer/my-jobs` - Get employer's jobs

### Applications
- `POST /api/applications/` - Submit application (Job Seeker only)
- `GET /api/applications/job/{id}` - Get applications for a job (Employer only)
- `GET /api/applications/my-applications` - Get user's applications
- `PUT /api/applications/{id}` - Update application status (Employer only)

### Upload
- `POST /api/upload/resume` - Upload resume file

## Application Flow

1. **Registration**: User registers as Job Seeker or Employer
2. **Login**: User logs in with email and password
3. **Browse Jobs**: Job seekers browse and search available jobs
4. **Apply**: Job seekers submit applications with resume
5. **Review**: Employers review applications and update status
6. **Track**: Job seekers track application progress

## Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set root directory to `client`
3. Add environment variable: `REACT_APP_API_URL=your-backend-url`
4. Deploy

### Backend (Render/Railway)
1. Connect your GitHub repository to Render/Railway
2. Set root directory to `server`
3. Add environment variables from `.env`
4. Deploy

### Database
- Use MongoDB Atlas for production database
- Update `MONGODB_URI` in production environment

## Environment Variables

### Server (.env)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT token generation
- `JWT_ALGORITHM` - Algorithm for JWT (default: HS256)
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret

### Client (.env)
- `REACT_APP_API_URL` - Backend API URL

## License

This project is open source and available for educational purposes.
