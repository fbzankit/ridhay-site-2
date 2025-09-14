# 👶 Ridhay Sukhija Profile Website

A complete full-stack profile website for baby influencer Ridhay Sukhija, featuring a public website and comprehensive admin panel.

## 📁 Project Structure

```
ridhay-website-export/
├── backend/                    # FastAPI backend
│   ├── server.py              # Main application
│   ├── requirements.txt       # Python dependencies
│   ├── Dockerfile            # Docker configuration
│   └── .env.example          # Environment variables template
├── frontend/                  # React frontend
│   ├── src/                  # Source code
│   ├── public/               # Static assets
│   ├── package.json          # Node dependencies
│   └── Dockerfile           # Docker configuration
├── database_backup/          # Database export files
│   ├── users.json           # Admin users
│   ├── blogs.json           # Blog posts
│   ├── affiliates.json      # Affiliate partners
│   ├── contacts.json        # Contact messages
│   ├── social_links.json    # Social media links
│   └── site_settings.json   # Website settings
├── deploy_scripts/          # Deployment automation
├── AWS_DEPLOYMENT_GUIDE.md  # Complete AWS deployment guide
├── docker-compose.yml       # Local development setup
└── README.md               # This file
```

## ✨ Features

### Public Website
- 🎨 Beautiful hero section with dynamic content
- 📖 About section with family story
- 📱 Social media integration (Instagram, YouTube)
- 🤝 Collaboration categories showcase
- 💰 Affiliate partnerships section
- 📝 Blog posts with rich content
- 📧 Contact form for inquiries
- 📱 Fully responsive design

### Admin Panel
- 🔐 Secure authentication system
- 📊 Analytics dashboard with statistics
- ✍️ Blog management (create, edit, delete)
- 🤝 Affiliate management with click tracking
- 📬 Contact message management
- ⚙️ Site settings configuration
- 👥 User management system

### Technical Features
- 🚀 FastAPI backend with async operations
- ⚛️ React frontend with modern UI components
- 🗄️ MongoDB database with proper indexing
- 🔒 JWT authentication and authorization
- 🎨 Tailwind CSS with custom styling
- 📱 Mobile-responsive design
- 🔍 SEO optimized

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone or extract the project
cd ridhay-website-export

# Start all services
docker-compose up -d

# Access the website
# Frontend: http://localhost:3000
# Backend API: http://localhost:8001/api/
# Admin Panel: http://localhost:3000/admin/login
```

### Option 2: Manual Setup

**Backend Setup:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB connection string

# Run the server
python server.py
```

**Frontend Setup:**
```bash
cd frontend
npm install
npm start
```

**Database Setup:**
```bash
# Import the provided database backup
# Using MongoDB Compass or mongorestore command
mongorestore --db ridhay_website database_backup/
```

## 🔑 Default Login Credentials

**Admin Panel Access:**
- URL: http://localhost:3000/admin/login
- Username: `admin`
- Password: `password`

## 🌐 Deployment Options

1. **AWS Deployment** - See [AWS_DEPLOYMENT_GUIDE.md](AWS_DEPLOYMENT_GUIDE.md) for complete instructions
2. **Docker Deployment** - Use the provided docker-compose.yml
3. **Heroku Deployment** - Configure for Heroku with provided scripts
4. **DigitalOcean Deployment** - Use droplet with Docker

## 📝 Configuration

### Environment Variables

**Backend (.env):**
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=ridhay_website
CORS_ORIGINS=http://localhost:3000
```

**Frontend (.env):**
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

### Database Collections

The application uses these MongoDB collections:
- `users` - Admin users and authentication
- `blogs` - Blog posts and articles
- `affiliates` - Partner brands and affiliate links
- `contacts` - Contact form submissions
- `social_links` - Social media platform links
- `site_settings` - Website configuration
- `advertisements` - Ad placements and tracking

## 🛠️ Development

### Adding New Features

1. **Backend API endpoints** - Add to `backend/server.py`
2. **Frontend components** - Add to `frontend/src/components/`
3. **Admin features** - Add to `frontend/src/components/admin/`
4. **Database models** - Define in `backend/server.py`

### Customization

- **Colors & Styling** - Update `frontend/src/App.css`
- **Content** - Modify through admin panel or database
- **Images** - Upload to cloud storage and update URLs
- **Social Links** - Configure in site settings

## 📊 Analytics & Monitoring

The application includes built-in analytics:
- Contact form submissions tracking
- Affiliate link click tracking
- Blog post view metrics
- Admin activity monitoring

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- CORS protection
- Input validation and sanitization
- SQL injection protection (using MongoDB)
- XSS protection

## 📱 Mobile Optimization

- Responsive design for all screen sizes
- Touch-friendly interface
- Fast loading times
- Mobile-first approach

## 🎨 Design System

- Modern gradient-based color scheme
- Family-friendly typography (Fredoka font)
- Consistent spacing and layout
- Accessible color contrasts
- Professional animations and transitions

## 🔧 Troubleshooting

### Common Issues:

1. **Port conflicts** - Change ports in docker-compose.yml
2. **Database connection** - Verify MongoDB is running
3. **CORS errors** - Update CORS_ORIGINS in backend .env
4. **Build failures** - Check Node.js and Python versions

### Getting Help:

1. Check application logs
2. Verify environment variables
3. Ensure all services are running
4. Test API endpoints individually

## 📄 License

This project is created for Ridhay Sukhija's family website. All rights reserved.

## 🤝 Contributing

This is a private family website project. For modifications or enhancements, please contact the website administrators.

---

**Built with ❤️ for the Sukhija Family**

For deployment support, refer to the comprehensive [AWS Deployment Guide](AWS_DEPLOYMENT_GUIDE.md).