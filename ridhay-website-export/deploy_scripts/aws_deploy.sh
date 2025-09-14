#!/bin/bash

# AWS Deployment Script for Ridhay's Website
# This script automates the deployment process to AWS

set -e

echo "🚀 Starting AWS deployment for Ridhay's Website..."

# Configuration
REGION="us-east-1"
BACKEND_INSTANCE_TYPE="t3.micro"
FRONTEND_BUCKET_NAME="ridhay-website-frontend-$(date +%s)"
KEY_NAME="ridhay-website-key"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI not found. Please install AWS CLI first."
        exit 1
    fi
    
    if ! command -v node &> /dev/null; then
        log_error "Node.js not found. Please install Node.js first."
        exit 1
    fi
    
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS credentials not configured. Run 'aws configure' first."
        exit 1
    fi
    
    log_info "Prerequisites check passed!"
}

# Create EC2 key pair
create_key_pair() {
    log_info "Creating EC2 key pair..."
    
    if aws ec2 describe-key-pairs --key-names $KEY_NAME &> /dev/null; then
        log_warn "Key pair $KEY_NAME already exists, skipping..."
    else
        aws ec2 create-key-pair --key-name $KEY_NAME --query 'KeyMaterial' --output text > ${KEY_NAME}.pem
        chmod 400 ${KEY_NAME}.pem
        log_info "Key pair created: ${KEY_NAME}.pem"
    fi
}

# Create security group
create_security_group() {
    log_info "Creating security group..."
    
    VPC_ID=$(aws ec2 describe-vpcs --filters "Name=isDefault,Values=true" --query 'Vpcs[0].VpcId' --output text)
    
    SG_ID=$(aws ec2 create-security-group \
        --group-name ridhay-website-sg \
        --description "Security group for Ridhay website" \
        --vpc-id $VPC_ID \
        --query 'GroupId' --output text 2>/dev/null || \
        aws ec2 describe-security-groups \
        --filters "Name=group-name,Values=ridhay-website-sg" \
        --query 'SecurityGroups[0].GroupId' --output text)
    
    # Add rules
    aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 22 --cidr 0.0.0.0/0 2>/dev/null || true
    aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 80 --cidr 0.0.0.0/0 2>/dev/null || true
    aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 443 --cidr 0.0.0.0/0 2>/dev/null || true
    aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 8001 --cidr 0.0.0.0/0 2>/dev/null || true
    
    echo $SG_ID
}

# Launch EC2 instance
launch_ec2_instance() {
    log_info "Launching EC2 instance..."
    
    SG_ID=$1
    
    # Get latest Ubuntu AMI
    AMI_ID=$(aws ec2 describe-images \
        --owners 099720109477 \
        --filters "Name=name,Values=ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*" \
        --query 'Images|sort_by(@, &CreationDate)[-1].ImageId' \
        --output text)
    
    INSTANCE_ID=$(aws ec2 run-instances \
        --image-id $AMI_ID \
        --count 1 \
        --instance-type $BACKEND_INSTANCE_TYPE \
        --key-name $KEY_NAME \
        --security-group-ids $SG_ID \
        --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=ridhay-website-backend}]' \
        --query 'Instances[0].InstanceId' \
        --output text)
    
    log_info "EC2 instance launched: $INSTANCE_ID"
    log_info "Waiting for instance to be running..."
    
    aws ec2 wait instance-running --instance-ids $INSTANCE_ID
    
    # Get public IP
    PUBLIC_IP=$(aws ec2 describe-instances \
        --instance-ids $INSTANCE_ID \
        --query 'Reservations[0].Instances[0].PublicIpAddress' \
        --output text)
    
    log_info "Instance is running at: $PUBLIC_IP"
    echo $INSTANCE_ID:$PUBLIC_IP
}

# Setup backend on EC2
setup_backend() {
    log_info "Setting up backend on EC2..."
    
    INSTANCE_INFO=$1
    INSTANCE_ID=$(echo $INSTANCE_INFO | cut -d: -f1)
    PUBLIC_IP=$(echo $INSTANCE_INFO | cut -d: -f2)
    
    # Wait a bit more for SSH to be ready
    sleep 30
    
    # Create setup script
    cat > setup_backend.sh << 'EOF'
#!/bin/bash
set -e

# Update system
sudo apt update && sudo apt upgrade -y

# Install Python, pip, nginx, git
sudo apt install python3-pip python3-venv nginx git curl -y

# Install Node.js for PM2
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Create application directory
mkdir -p /home/ubuntu/ridhay-website

echo "✅ Backend setup script completed"
EOF

    # Copy setup script and run it
    scp -i ${KEY_NAME}.pem -o StrictHostKeyChecking=no setup_backend.sh ubuntu@$PUBLIC_IP:/tmp/
    ssh -i ${KEY_NAME}.pem -o StrictHostKeyChecking=no ubuntu@$PUBLIC_IP 'chmod +x /tmp/setup_backend.sh && /tmp/setup_backend.sh'
    
    # Copy backend code
    scp -i ${KEY_NAME}.pem -o StrictHostKeyChecking=no -r ../backend ubuntu@$PUBLIC_IP:/home/ubuntu/ridhay-website/
    
    log_info "Backend setup completed on $PUBLIC_IP"
}

# Create S3 bucket for frontend
create_s3_bucket() {
    log_info "Creating S3 bucket for frontend..."
    
    aws s3 mb s3://$FRONTEND_BUCKET_NAME --region $REGION
    
    # Configure for static website hosting
    aws s3 website s3://$FRONTEND_BUCKET_NAME --index-document index.html --error-document index.html
    
    # Set bucket policy
    cat > bucket-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::$FRONTEND_BUCKET_NAME/*"
    }
  ]
}
EOF
    
    aws s3api put-bucket-policy --bucket $FRONTEND_BUCKET_NAME --policy file://bucket-policy.json
    rm bucket-policy.json
    
    log_info "S3 bucket created: $FRONTEND_BUCKET_NAME"
    echo $FRONTEND_BUCKET_NAME
}

# Build and deploy frontend
deploy_frontend() {
    log_info "Building and deploying frontend..."
    
    BUCKET_NAME=$1
    BACKEND_URL=$2
    
    cd ../frontend
    
    # Create production environment file
    cat > .env.production << EOF
REACT_APP_BACKEND_URL=http://$BACKEND_URL:8001
EOF
    
    # Install dependencies and build
    npm install
    npm run build
    
    # Deploy to S3
    aws s3 sync build/ s3://$BUCKET_NAME --delete
    
    WEBSITE_URL="http://$BUCKET_NAME.s3-website-$REGION.amazonaws.com"
    log_info "Frontend deployed to: $WEBSITE_URL"
    echo $WEBSITE_URL
    
    cd ../deploy_scripts
}

# Main deployment function
main() {
    log_info "🚀 Starting Ridhay Website AWS Deployment"
    
    check_prerequisites
    create_key_pair
    
    SG_ID=$(create_security_group)
    log_info "Security group created: $SG_ID"
    
    INSTANCE_INFO=$(launch_ec2_instance $SG_ID)
    PUBLIC_IP=$(echo $INSTANCE_INFO | cut -d: -f2)
    
    setup_backend $INSTANCE_INFO
    
    BUCKET_NAME=$(create_s3_bucket)
    WEBSITE_URL=$(deploy_frontend $BUCKET_NAME $PUBLIC_IP)
    
    log_info "🎉 Deployment completed successfully!"
    echo ""
    echo "📋 Deployment Summary:"
    echo "   Frontend URL: $WEBSITE_URL"
    echo "   Backend IP: $PUBLIC_IP"
    echo "   Backend API: http://$PUBLIC_IP:8001/api/"
    echo "   Admin Panel: $WEBSITE_URL/admin/login"
    echo "   SSH Key: ${KEY_NAME}.pem"
    echo ""
    echo "🔑 Next Steps:"
    echo "   1. SSH into backend: ssh -i ${KEY_NAME}.pem ubuntu@$PUBLIC_IP"
    echo "   2. Configure MongoDB connection in backend/.env"
    echo "   3. Start the backend application"
    echo "   4. Setup domain and SSL certificates"
    echo ""
    echo "📖 For detailed instructions, see AWS_DEPLOYMENT_GUIDE.md"
}

# Run main function
main "$@"