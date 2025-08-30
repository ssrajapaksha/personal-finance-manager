# Deployment Guide

## Environment Setup

### Required Environment Variables

\`\`\`env
# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# Authentication
NEXTAUTH_SECRET="your-production-secret-key"
NEXTAUTH_URL="https://your-domain.com"

# Optional: For development
NODE_ENV="production"
\`\`\`

### Database Setup

1. **PostgreSQL Database**
   - Create a PostgreSQL database
   - Update `DATABASE_URL` with connection string
   - Run migrations: `npm run db:migrate`
   - Seed data (optional): `npm run db:seed`

2. **SQLite (Development)**
   - Uses local file database
   - Automatically created on first run
   - Good for development and testing

## Deployment Platforms

### Vercel (Recommended)

1. **Connect Repository**
   \`\`\`bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel
   \`\`\`

2. **Environment Variables**
   - Add environment variables in Vercel dashboard
   - Or use Vercel CLI: `vercel env add`

3. **Database**
   - Use Vercel Postgres for managed database
   - Or connect to external PostgreSQL

### Railway

1. **Deploy from GitHub**
   - Connect your repository
   - Railway auto-detects Next.js

2. **Database**
   - Add PostgreSQL service
   - Connect with generated `DATABASE_URL`

3. **Environment Variables**
   - Set in Railway dashboard
   - Include all required variables

### Docker Deployment

1. **Create Dockerfile**
   \`\`\`dockerfile
   FROM node:18-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm ci --only=production
   
   COPY . .
   RUN npm run build
   
   EXPOSE 3000
   
   CMD ["npm", "start"]
   \`\`\`

2. **Build and Run**
   \`\`\`bash
   docker build -t finance-app .
   docker run -p 3000:3000 finance-app
   \`\`\`

### Traditional VPS

1. **Server Setup**
   \`\`\`bash
   # Install Node.js 18+
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Install PM2 for process management
   npm install -g pm2
   \`\`\`

2. **Application Setup**
   \`\`\`bash
   # Clone repository
   git clone <your-repo>
   cd personal-finance-manager
   
   # Install dependencies
   npm ci --only=production
   
   # Build application
   npm run build
   
   # Start with PM2
   pm2 start npm --name "finance-app" -- start
   pm2 save
   pm2 startup
   \`\`\`

3. **Nginx Configuration**
   \`\`\`nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   \`\`\`

## Database Migration

### Production Migration

1. **Backup Database**
   \`\`\`bash
   pg_dump $DATABASE_URL > backup.sql
   \`\`\`

2. **Run Migrations**
   \`\`\`bash
   npm run db:migrate
   \`\`\`

3. **Verify Migration**
   \`\`\`bash
   npm run db:generate
   \`\`\`

### Data Migration from SQLite

1. **Export SQLite Data**
   \`\`\`bash
   sqlite3 prisma/dev.db .dump > sqlite_dump.sql
   \`\`\`

2. **Convert to PostgreSQL**
   - Use tools like `pgloader` or manual conversion
   - Update data types and syntax

3. **Import to PostgreSQL**
   \`\`\`bash
   psql $DATABASE_URL < converted_dump.sql
   \`\`\`

## Performance Optimization

### Build Optimization

1. **Analyze Bundle**
   \`\`\`bash
   npm install -g @next/bundle-analyzer
   ANALYZE=true npm run build
   \`\`\`

2. **Optimize Images**
   - Use Next.js Image component
   - Configure image domains in `next.config.js`

3. **Enable Compression**
   \`\`\`javascript
   // next.config.js
   module.exports = {
     compress: true,
     experimental: {
       optimizeCss: true,
     },
   }
   \`\`\`

### Database Optimization

1. **Connection Pooling**
   \`\`\`env
   DATABASE_URL="postgresql://user:pass@host/db?connection_limit=10&pool_timeout=20"
   \`\`\`

2. **Indexes**
   - Add indexes for frequently queried fields
   - Monitor query performance

3. **Caching**
   - Implement Redis for session storage
   - Cache frequently accessed data

## Monitoring and Logging

### Application Monitoring

1. **Health Check Endpoint**
   \`\`\`typescript
   // app/api/health/route.ts
   export async function GET() {
     return Response.json({ status: 'ok', timestamp: new Date().toISOString() })
   }
   \`\`\`

2. **Error Tracking**
   - Use Sentry for error monitoring
   - Log important application events

3. **Performance Monitoring**
   - Monitor response times
   - Track database query performance

### Log Management

1. **Structured Logging**
   \`\`\`typescript
   console.log(JSON.stringify({
     level: 'info',
     message: 'User logged in',
     userId: user.id,
     timestamp: new Date().toISOString()
   }))
   \`\`\`

2. **Log Aggregation**
   - Use services like LogDNA, Papertrail
   - Set up log rotation for file-based logs

## Security Considerations

### Production Security

1. **Environment Variables**
   - Never commit secrets to version control
   - Use strong, unique secrets
   - Rotate secrets regularly

2. **HTTPS**
   - Always use HTTPS in production
   - Configure SSL certificates
   - Enable HSTS headers

3. **Database Security**
   - Use connection pooling
   - Limit database user permissions
   - Enable database SSL

4. **Rate Limiting**
   \`\`\`typescript
   // Implement rate limiting for API routes
   import rateLimit from 'express-rate-limit'
   \`\`\`

### Backup Strategy

1. **Database Backups**
   \`\`\`bash
   # Daily backup script
   #!/bin/bash
   DATE=$(date +%Y%m%d_%H%M%S)
   pg_dump $DATABASE_URL > "backup_$DATE.sql"
   \`\`\`

2. **File Backups**
   - Backup uploaded files
   - Store backups in different location

3. **Automated Backups**
   - Set up cron jobs for regular backups
   - Test backup restoration process

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Check TypeScript errors

2. **Database Connection Issues**
   - Verify connection string format
   - Check network connectivity
   - Validate database credentials

3. **Performance Issues**
   - Monitor database query performance
   - Check for memory leaks
   - Optimize large data operations

### Debug Mode

1. **Enable Debug Logging**
   \`\`\`env
   DEBUG=true
   LOG_LEVEL=debug
   \`\`\`

2. **Database Query Logging**
   \`\`\`typescript
   // In prisma client configuration
   const prisma = new PrismaClient({
     log: ['query', 'info', 'warn', 'error'],
   })
   \`\`\`

3. **Performance Profiling**
   \`\`\`bash
   # Profile application
   node --prof app.js
   node --prof-process isolate-*.log > processed.txt
