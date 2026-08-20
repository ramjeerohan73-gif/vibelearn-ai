# Production Deployment Guide - AI Speaking Practice

## Overview

This guide covers deploying the AI Speaking Practice system to production with security, scalability, and reliability considerations.

---

## Prerequisites

### Required Services
- **Node.js** 18+ (backend)
- **React** with Vite (frontend)
- **SQLite** (database) or PostgreSQL (recommended for production)
- **OpenAI API** account with API key
- **Redis** (optional, for distributed rate limiting and caching)

### Required Environment Variables

```bash
# Backend (.env)
PORT=3001
NODE_ENV=production

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=7d

# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_WHISPER_MODEL=whisper-1
OPENAI_MAX_RETRIES=3
OPENAI_RETRY_DELAY=1000
OPENAI_MAX_TOKENS=2000
OPENAI_DAILY_COST_LIMIT=10.00
OPENAI_HOURLY_REQUEST_LIMIT=100

# Database
DATABASE_PATH=./database/vibelearn.db

# Frontend URL
FRONTEND_URL=https://your-frontend-domain.com

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads/audio

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Firebase (if using)
FIREBASE_API_KEY=your-firebase-api-key
FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
FIREBASE_PROJECT_ID=your-firebase-project-id

# Supabase (if using)
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

## Security Checklist

### Before Deployment

- [ ] Change all default secrets and passwords
- [ ] Enable HTTPS for all endpoints
- [ ] Configure CORS to allow only your frontend domain
- [ ] Enable CSRF protection
- [ ] Set up rate limiting
- [ ] Configure file upload security
- [ ] Enable input sanitization
- [ ] Set up logging and monitoring
- [ ] Configure backup strategy
- [ ] Review and update dependencies

### Security Headers

Add these headers to your reverse proxy (nginx/Apache):

```nginx
# nginx example
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';" always;
```

---

## Database Setup

### SQLite (Development/Small Scale)

```bash
# Initialize database
cd backend
node scripts/setupStorage.js
node scripts/initDatabase.js
```

### PostgreSQL (Production Recommended)

```sql
-- Create database
CREATE DATABASE vibelearn;

-- Run schema
psql vibelearn < database/schema.postgres.sql
```

Update `backend/config/database.js` to use PostgreSQL:

```javascript
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});
```

---

## Backend Deployment

### Option 1: VPS/Dedicated Server

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone your-repo-url
cd vibelearn-ai/backend

# Install dependencies
npm install --production

# Setup storage
node scripts/setupStorage.js

# Start with PM2
npm install -g pm2
pm2 start server.js --name vibelearn-backend
pm2 save
pm2 startup
```

### Option 2: Docker

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN node scripts/setupStorage.js

EXPOSE 3001

CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
      - DATABASE_PATH=/app/database/vibelearn.db
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/database:/app/database
    restart: unless-stopped

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
    restart: unless-stopped
```

---

## Frontend Deployment

### Option 1: Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel --prod
```

### Option 2: Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
cd frontend
npm run build
netlify deploy --prod --dir=dist
```

### Option 3: Nginx

```bash
# Build frontend
cd frontend
npm run build

# Copy to nginx
sudo cp -r dist/* /var/www/vibelearn/
```

```nginx
# /etc/nginx/sites-available/vibelearn
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/vibelearn;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

---

## SSL/TLS Configuration

### Using Let's Encrypt

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
```

---

## Monitoring and Logging

### Application Monitoring

```bash
# Install monitoring tools
npm install -g pm2
pm2 install pm2-logrotate

# Configure log rotation
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Health Check Endpoint

The backend includes a health check at `/health`:

```bash
curl https://your-domain.com/health
```

Response:
```json
{
  "success": true,
  "message": "VibeLearn AI Backend is running",
  "timestamp": "2024-01-15T10:00:00.000Z"
}
```

---

## Backup Strategy

### Database Backup

```bash
# SQLite backup
cp backend/database/vibelearn.db backups/vibelearn-$(date +%Y%m%d).db

# PostgreSQL backup
pg_dump vibelearn > backups/vibelearn-$(date +%Y%m%d).sql
```

### Automated Backup Script

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d)
BACKUP_DIR="/backups"

# Database backup
pg_dump vibelearn > "$BACKUP_DIR/vibelearn-$DATE.sql"

# Audio files backup
tar -czf "$BACKUP_DIR/audio-$DATE.tar.gz" backend/uploads/audio/

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

Add to crontab:
```bash
0 2 * * * /path/to/backup.sh
```

---

## Scaling Considerations

### Horizontal Scaling

For high traffic, deploy multiple backend instances behind a load balancer:

```nginx
upstream vibelearn_backend {
    server backend1:3001;
    server backend2:3001;
    server backend3:3001;
}

server {
    location /api {
        proxy_pass http://vibelearn_backend;
    }
}
```

### Database Scaling

- **SQLite**: Good for < 1000 users
- **PostgreSQL**: Recommended for production
- **Redis**: For caching and distributed rate limiting

### CDN for Static Assets

Use Cloudflare or similar CDN for:
- Frontend static files
- Audio file downloads
- API response caching (read-only endpoints)

---

## Cost Control

### OpenAI API Costs

Monitor usage with the built-in cost tracking:

```javascript
import { getUsageStats } from './utils/openaiHelper.js';

const stats = getUsageStats();
console.log(stats);
// {
//   dailyCost: "5.50",
//   dailyCostLimit: "10.00",
//   hourlyRequestCount: 45,
//   hourlyRequestLimit: 100,
//   costRemaining: "4.50"
// }
```

### Cost Optimization Tips

1. **Cache content**: Reuse generated reading content
2. **Limit token usage**: Set appropriate max_tokens
3. **Use cheaper models**: Consider gpt-3.5-turbo for simple tasks
4. **Monitor usage**: Set up alerts for cost thresholds
5. **Implement quotas**: Per-user daily limits

---

## Performance Optimization

### Backend

- Enable gzip compression
- Implement response caching
- Use connection pooling for database
- Optimize database queries with indexes
- Use Redis for session storage

### Frontend

- Code splitting
- Lazy loading
- Image optimization
- Service worker for offline support
- CDN for static assets

---

## Error Handling

### Graceful Degradation

The system includes MOCK_AI mode for when OpenAI is unavailable:

```javascript
// Frontend automatically falls back to MOCK_AI
// when backend is down or API keys are missing
```

### Error Monitoring

Set up error tracking with Sentry or similar:

```javascript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: process.env.NODE_ENV
});
```

---

## Maintenance

### Regular Tasks

- **Daily**: Check logs, monitor costs
- **Weekly**: Review security updates, backup verification
- **Monthly**: Dependency updates, performance review
- **Quarterly**: Security audit, capacity planning

### Dependency Updates

```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Audit for vulnerabilities
npm audit
npm audit fix
```

---

## Troubleshooting

### Common Issues

**Issue**: High memory usage
**Solution**: Implement database connection pooling, increase swap space

**Issue**: Slow API responses
**Solution**: Add caching, optimize database queries, use CDN

**Issue**: OpenAI rate limits
**Solution**: Implement request queuing, increase retry delays, use MOCK_AI fallback

**Issue**: File upload failures
**Solution**: Check disk space, verify file permissions, increase timeout

---

## Support and Maintenance

### Log Locations

- **Application logs**: `backend/logs/`
- **Error logs**: `backend/logs/error.log`
- **Access logs**: `backend/logs/access.log`
- **Nginx logs**: `/var/log/nginx/`

### Contact Information

- **Documentation**: See project README
- **Issues**: GitHub Issues
- **Emergency**: Contact DevOps team

---

## Appendix

### Environment Variables Reference

See `.env.example` for complete list of environment variables.

### API Documentation

See `API_DOCUMENTATION.md` for complete API reference.

### Security Audit

See `SECURITY_AUDIT.md` for security findings and recommendations.

---

## Deployment Checklist

- [ ] All environment variables configured
- [ ] Database initialized and seeded
- [ ] SSL/TLS certificates installed
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] File upload security configured
- [ ] CSRF protection enabled
- [ ] Input sanitization enabled
- [ ] Logging and monitoring set up
- [ ] Backup strategy implemented
- [ ] Health check endpoint accessible
- [ ] Frontend deployed and tested
- [ ] Backend deployed and tested
- [ ] OpenAI API key configured
- [ ] Cost limits configured
- [ ] Error monitoring set up
- [ ] Documentation updated
- [ ] Team trained on deployment process

---

**Last Updated**: 2024-01-15
**Version**: 1.0.0
