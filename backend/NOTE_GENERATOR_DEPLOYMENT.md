# Instant Note Generator - Deployment Guide

## Production Deployment Checklist

### 1. Environment Setup

#### Server Requirements
- **OS**: Linux (Ubuntu 20.04+ recommended)
- **CPU**: 4+ cores
- **RAM**: 8GB+ (16GB recommended for high concurrency)
- **Storage**: 100GB+ SSD
- **Node.js**: 18.x or higher

#### Required Services
- SQLite (embedded)
- OpenAI API access
- (Optional) Google Vision API for enhanced OCR

### 2. Installation Steps

```bash
# Clone repository
git clone <repository-url>
cd vibelearn-ai/backend

# Install dependencies
npm install --production

# Create required directories
mkdir -p uploads exports logs

# Set permissions
chmod 755 uploads exports logs
```

### 3. Configuration

#### Environment Variables

Create `.env` file with production values:

```env
# Server Configuration
PORT=3001
FRONTEND_URL=https://your-frontend-domain.com

# JWT Configuration
JWT_SECRET=<generate-strong-random-32-char-string>
JWT_EXPIRES_IN=7d

# OpenAI Configuration
OPENAI_API_KEY=<your-production-openai-key>
OPENAI_MODEL=gpt-4-turbo-preview

# File Upload Configuration
MAX_FILE_SIZE=52428800
UPLOAD_DIR=/var/www/vibelearn/uploads
ALLOWED_FILE_TYPES=pdf,doc,docx,txt,ppt,pptx,jpg,png,webp,heic

# Security Configuration
ENCRYPTION_KEY=<generate-strong-random-32-char-string>
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# OCR Configuration (Optional)
GOOGLE_VISION_API_KEY=<your-google-vision-key>
```

#### Generate Secure Keys

```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate encryption key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Database Setup

```bash
# Database is automatically created on first run
# Location: vibelearn_ai.db in project root

# For production, consider:
# - Regular backups
# - Database replication
# - Migration to PostgreSQL for scaling
```

### 5. Process Management

#### Using PM2 (Recommended)

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start server.js --name vibelearn-backend

# Configure PM2 for auto-restart
pm2 startup
pm2 save

# Monitor
pm2 monit

# View logs
pm2 logs vibelearn-backend

# Restart
pm2 restart vibelearn-backend

# Stop
pm2 stop vibelearn-backend
```

#### PM2 Ecosystem File

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'vibelearn-backend',
    script: './server.js',
    instances: 2, // Adjust based on CPU cores
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
```

Start with:
```bash
pm2 start ecosystem.config.js
```

### 6. Nginx Configuration

#### Reverse Proxy Setup

```nginx
server {
    listen 80;
    server_name api.vibelearn.ai;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.vibelearn.ai;

    # SSL Configuration
    ssl_certificate /etc/ssl/certs/vibelearn.crt;
    ssl_certificate_key /etc/ssl/private/vibelearn.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # File Upload Size
    client_max_body_size 50M;

    # Proxy Settings
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health Check Endpoint
    location /health {
        proxy_pass http://localhost:3001/health;
        access_log off;
    }
}
```

### 7. SSL Certificate

#### Using Let's Encrypt

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate Certificate
sudo certbot --nginx -d api.vibelearn.ai

# Auto-renewal is configured automatically
```

### 8. Firewall Configuration

```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

### 9. Monitoring & Logging

#### Log Rotation

Create `/etc/logrotate.d/vibelearn`:

```
/var/www/vibelearn/backend/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
```

#### Application Monitoring

Consider using:
- **New Relic** for APM
- **Datadog** for infrastructure monitoring
- **Sentry** for error tracking
- **Prometheus + Grafana** for metrics

### 10. Backup Strategy

#### Database Backup

```bash
# Create backup script
cat > /usr/local/bin/backup-vibelearn.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/vibelearn"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
cp /var/www/vibelearn/vibelearn_ai.db $BACKUP_DIR/vibelearn_$DATE.db
find $BACKUP_DIR -name "vibelearn_*.db" -mtime +7 -delete
EOF

chmod +x /usr/local/bin/backup-vibelearn.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-vibelearn.sh
```

#### File Backup

```bash
# Backup uploaded files
rsync -avz /var/www/vibelearn/uploads/ /var/backups/vibelearn/uploads/
```

### 11. Scaling Considerations

#### Horizontal Scaling

For high traffic:
1. Use load balancer (AWS ALB, Nginx)
2. Deploy multiple backend instances
3. Use shared storage (S3, EFS)
4. Migrate to PostgreSQL for database
5. Implement Redis for caching

#### Vertical Scaling

- Increase CPU cores
- Add more RAM
- Use SSD storage
- Optimize database queries

### 12. Performance Optimization

#### Node.js Optimization

```javascript
// In server.js
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  // Start server
}
```

#### Database Optimization

- Add indexes for frequently queried fields
- Use connection pooling
- Implement query caching
- Regular database maintenance

#### Caching Strategy

```javascript
// Consider Redis for caching
// Cache validation results
// Cache extracted content
// Cache generated notes
```

### 13. Security Hardening

#### Application Security

1. **Dependencies**: Run `npm audit` regularly
2. **Environment Variables**: Never commit `.env` file
3. **File Permissions**: Restrict access to sensitive files
4. **Rate Limiting**: Already implemented, adjust as needed
5. **Input Validation**: Already implemented
6. **SQL Injection**: Using parameterized queries

#### Server Security

```bash
# Update system regularly
sudo apt-get update && sudo apt-get upgrade

# Install fail2ban
sudo apt-get install fail2ban

# Configure automatic security updates
sudo apt-get install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

### 14. Testing

#### Pre-deployment Testing

```bash
# Run tests (if implemented)
npm test

# Load testing
npm install -g artillery
artillery run load-test.yml
```

#### Smoke Test

```bash
# Test health endpoint
curl https://api.vibelearn.ai/health

# Test authentication
curl -X POST https://api.vibelearn.ai/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### 15. Rollback Plan

```bash
# Quick rollback using PM2
pm2 revert vibelearn-backend

# Or restore from backup
cp /var/backups/vibelearn/vibelearn_<date>.db /var/www/vibelearn/vibelearn_ai.db
pm2 restart vibelearn-backend
```

### 16. Documentation

- Update API documentation
- Document any custom configurations
- Maintain deployment logs
- Create runbooks for common issues

## Troubleshooting

### Server Won't Start

```bash
# Check logs
pm2 logs vibelearn-backend

# Check port availability
netstat -tlnp | grep 3001

# Check Node version
node --version
```

### Database Issues

```bash
# Check database file
ls -la vibelearn_ai.db

# Check permissions
chmod 644 vibelearn_ai.db

# Repair database (SQLite)
sqlite3 vibelearn_ai.db "PRAGMA integrity_check;"
```

### Memory Issues

```bash
# Check memory usage
pm2 monit

# Increase memory limit in PM2 config
max_memory_restart: '2G'
```

### File Upload Issues

```bash
# Check upload directory
ls -la uploads/

# Check permissions
chmod 755 uploads/

# Check disk space
df -h
```

## Maintenance Schedule

### Daily
- Monitor error logs
- Check disk space
- Verify backups completed

### Weekly
- Review performance metrics
- Check OpenAI API usage
- Review security logs

### Monthly
- Update dependencies
- Review and optimize database
- Test disaster recovery
- Review and update documentation

## Support Contacts

- **Development Team**: dev@vibelearn.ai
- **Infrastructure**: infra@vibelearn.ai
- **Emergency**: oncall@vibelearn.ai
