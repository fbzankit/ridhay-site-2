# Ridhay Sukhija Website - AWS Deployment Guide

This guide will help you deploy Ridhay's profile website on AWS using EC2, MongoDB Atlas, and CloudFront.

## 📋 Prerequisites

- AWS Account with billing enabled
- Domain name (optional but recommended)
- Basic knowledge of terminal/command line
- Git installed on your local machine

## 🏗️ Architecture Overview

- **Frontend**: React app served via AWS CloudFront + S3
- **Backend**: FastAPI on AWS EC2 
- **Database**: MongoDB Atlas (managed MongoDB service)
- **Domain**: Route 53 (optional)

## 📦 What's Included

```
ridhay-website-export/
├── backend/                 # FastAPI backend code
├── frontend/               # React frontend code  
├── database_backup/        # Database export files
├── AWS_DEPLOYMENT_GUIDE.md # This guide
├── database_export.py      # Database export script
├── deploy_scripts/         # Deployment automation scripts
└── docker-compose.yml      # Local development setup
```

## 🚀 Step-by-Step Deployment

### Step 1: Setup MongoDB Atlas (Database)

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/atlas
   - Sign up for free account
   - Create a new cluster (free tier available)

2. **Configure Database Access**
   ```bash
   # In Atlas dashboard:
   # 1. Go to Database Access
   # 2. Add Database User with read/write permissions
   # 3. Go to Network Access  
   # 4. Add IP Address: 0.0.0.0/0 (allow from anywhere)
   # 5. Get connection string from "Connect" button
   ```

3. **Import Your Data**
   ```bash
   # Install MongoDB tools locally
   # Use the database_backup/ files to restore data
   mongorestore --uri="your-atlas-connection-string" --db=ridhay_website database_backup/
   ```

### Step 2: Deploy Backend on AWS EC2

1. **Launch EC2 Instance**
   ```bash
   # In AWS Console:
   # 1. Launch new EC2 instance
   # 2. Choose Ubuntu 22.04 LTS
   # 3. Instance type: t3.micro (free tier)
   # 4. Create key pair for SSH access
   # 5. Configure security group:
   #    - SSH (22) from your IP
   #    - HTTP (80) from anywhere
   #    - HTTPS (443) from anywhere
   #    - Custom TCP (8001) from anywhere
   ```

2. **Connect to EC2 and Setup Environment**
   ```bash
   # SSH into your instance
   ssh -i your-key.pem ubuntu@your-ec2-ip
   
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Python and required packages
   sudo apt install python3-pip python3-venv nginx git -y
   
   # Clone your code (upload the backend folder)
   mkdir -p /home/ubuntu/ridhay-website
   # Upload backend folder to /home/ubuntu/ridhay-website/backend
   ```

3. **Setup Backend Application**
   ```bash
   cd /home/ubuntu/ridhay-website/backend
   
   # Create virtual environment
   python3 -m venv venv
   source venv/bin/activate
   
   # Install dependencies
   pip install -r requirements.txt
   
   # Create environment file
   cat > .env << EOF
   MONGO_URL=your-mongodb-atlas-connection-string
   DB_NAME=ridhay_website
   CORS_ORIGINS=https://your-domain.com,https://www.your-domain.com
   EOF
   
   # Test the application
   python server.py
   ```

4. **Setup Nginx and SSL**
   ```bash
   # Install Certbot for SSL
   sudo apt install snapd
   sudo snap install core; sudo snap refresh core
   sudo snap install --classic certbot
   
   # Create Nginx configuration
   sudo tee /etc/nginx/sites-available/ridhay-api << EOF
   server {
       listen 80;
       server_name api.your-domain.com;
       
       location / {
           proxy_pass http://127.0.0.1:8001;
           proxy_set_header Host \$host;
           proxy_set_header X-Real-IP \$remote_addr;
           proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto \$scheme;
       }
   }
   EOF
   
   # Enable site
   sudo ln -s /etc/nginx/sites-available/ridhay-api /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   
   # Get SSL certificate
   sudo certbot --nginx -d api.your-domain.com
   ```

5. **Setup PM2 for Process Management**
   ```bash
   # Install Node.js and PM2
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo npm install -g pm2
   
   # Create PM2 config
   cat > ecosystem.config.js << EOF
   module.exports = {
     apps: [{
       name: 'ridhay-api',
       script: 'python',
       args: 'server.py',
       cwd: '/home/ubuntu/ridhay-website/backend',
       interpreter: '/home/ubuntu/ridhay-website/backend/venv/bin/python',
       env: {
         NODE_ENV: 'production'
       }
     }]
   }
   EOF
   
   # Start application with PM2
   pm2 start ecosystem.config.js
   pm2 startup
   pm2 save
   ```

### Step 3: Deploy Frontend on AWS S3 + CloudFront

1. **Build React Application**
   ```bash
   # On your local machine, in the frontend folder:
   cd frontend
   
   # Update environment variables
   cat > .env << EOF
   REACT_APP_BACKEND_URL=https://api.your-domain.com
   EOF
   
   # Install dependencies and build
   npm install
   npm run build
   ```

2. **Create S3 Bucket**
   ```bash
   # In AWS Console:
   # 1. Create S3 bucket (e.g., ridhay-website-frontend)
   # 2. Enable static website hosting
   # 3. Upload build/ folder contents to bucket
   # 4. Set bucket policy for public read access:
   ```
   
   **S3 Bucket Policy:**
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::ridhay-website-frontend/*"
       }
     ]
   }
   ```

3. **Setup CloudFront Distribution**
   ```bash
   # In AWS Console:
   # 1. Create CloudFront distribution
   # 2. Origin: Your S3 bucket
   # 3. Default root object: index.html
   # 4. Error pages: 404 -> /index.html (for React Router)
   # 5. Add custom domain (optional)
   # 6. Request SSL certificate in Certificate Manager
   ```

### Step 4: Setup Domain (Optional)

1. **Configure Route 53**
   ```bash
   # If using custom domain:
   # 1. Add domain to Route 53
   # 2. Create A record pointing to CloudFront
   # 3. Create CNAME for api subdomain pointing to EC2
   ```

## 🔒 Security Considerations

1. **Environment Variables**
   ```bash
   # Never commit .env files to version control
   # Use AWS Systems Manager Parameter Store for production secrets
   ```

2. **Database Security**
   ```bash
   # In MongoDB Atlas:
   # 1. Restrict IP access to your EC2 instance only
   # 2. Use strong database passwords
   # 3. Enable database encryption
   ```

3. **EC2 Security**
   ```bash
   # 1. Keep system updated
   # 2. Use security groups properly
   # 3. Regular security patches
   # 4. Monitor with CloudWatch
   ```

## 📊 Monitoring and Maintenance

1. **CloudWatch Setup**
   ```bash
   # Monitor EC2 instance metrics
   # Set up alarms for high CPU/memory usage
   # Monitor application logs
   ```

2. **Backup Strategy**
   ```bash
   # 1. Regular MongoDB Atlas backups (automatic)
   # 2. EC2 snapshot backups
   # 3. S3 versioning for frontend
   ```

## 💰 Cost Optimization

- **Free Tier Usage**: EC2 t3.micro, S3, CloudFront have free tier allowances
- **MongoDB Atlas**: Free tier provides 512MB storage
- **Estimated Monthly Cost**: $5-15 for small traffic

## 🛠️ Useful Commands

```bash
# Backend management
pm2 status                    # Check application status
pm2 logs ridhay-api          # View application logs
pm2 restart ridhay-api       # Restart application

# Database operations
python database_export.py    # Export current database
mongorestore --uri="..." ... # Restore database backup

# Frontend deployment
npm run build                # Build React app
aws s3 sync build/ s3://bucket-name --delete  # Deploy to S3
```

## 🔧 Troubleshooting

### Common Issues:

1. **CORS Errors**
   ```bash
   # Update CORS_ORIGINS in backend/.env
   # Restart PM2 application
   ```

2. **Database Connection Issues**
   ```bash
   # Check MongoDB Atlas connection string
   # Verify IP whitelist in Atlas
   # Test connection from EC2
   ```

3. **Frontend Not Loading**
   ```bash
   # Check CloudFront error pages configuration
   # Verify S3 bucket policy
   # Check browser console for errors
   ```

## 📞 Support

For deployment issues:
1. Check application logs: `pm2 logs ridhay-api`
2. Check nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. Verify environment variables are set correctly

## 📝 Post-Deployment Checklist

- [ ] Backend API accessible at https://api.your-domain.com/api/
- [ ] Frontend loading at https://your-domain.com
- [ ] Admin login working at https://your-domain.com/admin/login
- [ ] Contact form submitting successfully
- [ ] SSL certificates installed and working
- [ ] Database connection established
- [ ] PM2 process running and auto-starting
- [ ] CloudWatch monitoring setup
- [ ] Domain DNS configured (if using custom domain)

## 🚀 Go Live!

Once everything is working:
1. Update social media links to point to your new domain
2. Test all functionality thoroughly
3. Set up monitoring and alerts
4. Create regular backup schedules

**Congratulations! Ridhay's website is now live on AWS! 🎉**