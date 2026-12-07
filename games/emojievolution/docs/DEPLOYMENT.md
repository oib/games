# Deployment Guide for Emoji Evolution

## Overview

This guide covers various deployment scenarios for Emoji Evolution, from local development to production environments. The application is designed to be lightweight and flexible, supporting multiple deployment strategies.

## Prerequisites

### System Requirements

- **CPU**: 2 cores minimum (4+ recommended for Ollama)
- **RAM**: 4GB minimum (8GB+ recommended for larger models)
- **Storage**: 10GB free space (for models and application)
- **OS**: Linux, macOS, or Windows

### Software Dependencies

- Python 3.11+
- Node.js 16+ (optional, for development tools)
- Docker (optional, for containerized deployment)
- Ollama (for AI functionality)

## Local Development Deployment

### Quick Start

```bash
# 1. Clone and setup
git clone <repository-url>
cd emojievolution
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Start Ollama
ollama serve
ollama pull llama2  # or preferred model

# 4. Run the application
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Development Configuration

Create `.env.development`:
```env
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama2
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true
LOG_LEVEL=debug
```

Run with environment variables:
```bash
export $(cat .env.development | xargs)
uvicorn main:app --reload
```

## Docker Deployment

### Dockerfile

```dockerfile
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN groupadd -r appuser && useradd -r -g appuser appuser

# Copy requirements first for better caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Set permissions
RUN chown -R appuser:appuser /app
USER appuser

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/ || exit 1

# Start command
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Docker Compose

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  emojievolution:
    build: .
    ports:
      - "8000:8000"
    environment:
      - OLLAMA_HOST=http://ollama:11434
      - OLLAMA_MODEL=llama2
    depends_on:
      - ollama
    restart: unless-stopped
    networks:
      - app-network

  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
    restart: unless-stopped
    networks:
      - app-network
    # Pull model on startup
    command: >
      sh -c "
      ollama serve &
      ollama pull llama2 &&
      wait
      "

volumes:
  ollama_data:

networks:
  app-network:
    driver: bridge
```

### Docker Commands

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild with changes
docker-compose up -d --build
```

## Production Deployment

### Systemd Service (Linux)

Create `/etc/systemd/system/emojievolution.service`:
```ini
[Unit]
Description=Emoji Evolution Game
After=network.target

[Service]
Type=simple
User=emojievolution
Group=emojievolution
WorkingDirectory=/opt/emojievolution
Environment=PATH=/opt/emojievolution/venv/bin
ExecStart=/opt/emojievolution/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable emojievolution
sudo systemctl start emojievolution
sudo systemctl status emojievolution
```

### Nginx Reverse Proxy

Create `/etc/nginx/sites-available/emojievolution`:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL configuration
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";

    # Static files
    location /static {
        alias /opt/emojievolution/static;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API and main app
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/emojievolution /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### SSL/TLS Setup

Using Let's Encrypt:
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Cloud Deployment

### AWS EC2

1. **Launch EC2 Instance**
   - Ubuntu 22.04 LTS
   - t3.medium or larger
   - Configure security groups (HTTP 80, HTTPS 443)

2. **Setup Application**
   ```bash
   # SSH into instance
   ssh -i key.pem ubuntu@your-ip
   
   # Install dependencies
   sudo apt update
   sudo apt install python3.11 python3.11-venv nginx
   
   # Clone and setup
   git clone <repository-url>
   cd emojievolution
   python3.11 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Configure and Run**
   ```bash
   # Setup systemd service
   sudo cp deployment/emojievolution.service /etc/systemd/system/
   sudo systemctl enable emojievolution
   sudo systemctl start emojievolution
   
   # Setup nginx
   sudo cp deployment/nginx.conf /etc/nginx/sites-available/emojievolution
   sudo ln -s /etc/nginx/sites-available/emojievolution /etc/nginx/sites-enabled/
   sudo systemctl reload nginx
   ```

### Google Cloud Platform

1. **Create VM Instance**
   ```bash
   gcloud compute instances create emojievolution \
       --machine-type=e2-medium \
       --image-family=ubuntu-2204-lts \
       --image-project=ubuntu-os-cloud \
       --tags=http-server,https-server
   ```

2. **Setup Firewall Rules**
   ```bash
   gcloud compute firewall-rules create allow-http \
       --allow tcp:80 --source-ranges 0.0.0.0/0 \
       --target-tags http-server
   ```

3. **Deploy Application**
   ```bash
   gcloud compute ssh emojievolution
   # Follow same setup as AWS EC2
   ```

### Kubernetes Deployment

Create `k8s/deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: emojievolution
spec:
  replicas: 2
  selector:
    matchLabels:
      app: emojievolution
  template:
    metadata:
      labels:
        app: emojievolution
    spec:
      containers:
      - name: emojievolution
        image: emojievolution:latest
        ports:
        - containerPort: 8000
        env:
        - name: OLLAMA_HOST
          value: "http://ollama-service:11434"
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: emojievolution-service
spec:
  selector:
    app: emojievolution
  ports:
  - port: 80
    targetPort: 8000
  type: LoadBalancer
```

## Monitoring and Logging

### Application Monitoring

Create `monitoring/prometheus.yml`:
```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'emojievolution'
    static_configs:
      - targets: ['localhost:8000']
```

### Log Management

```python
# logging_config.py
import logging
from logging.handlers import RotatingFileHandler

def setup_logging():
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            RotatingFileHandler('app.log', maxBytes=10485760, backupCount=5),
            logging.StreamHandler()
        ]
    )
```

## Backup and Recovery

### Data Backup

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/emojievolution"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup application
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /opt/emojievolution

# Backup Ollama models
tar -czf $BACKUP_DIR/ollama_$DATE.tar.gz /root/.ollama

# Cleanup old backups (keep 7 days)
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

### Recovery Process

```bash
# Restore application
sudo systemctl stop emojievolution
sudo tar -xzf app_20231201_120000.tar.gz -C /
sudo systemctl start emojievolution

# Restore Ollama
sudo systemctl stop ollama
sudo tar -xzf ollama_20231201_120000.tar.gz -C /
sudo systemctl start ollama
```

## Performance Optimization

### Caching

```python
# Add caching to FastAPI
from fastapi_cache import FastAPICache
from fastapi_cache.backends.redis import RedisBackend
from redis import asyncio as aioredis

@app.on_event("startup")
async def startup():
    redis = aioredis.from_url("redis://localhost")
    FastAPICache.init(RedisBackend(redis), prefix="fastapi-cache")
```

### Load Balancing

```nginx
upstream emojievolution {
    server 127.0.0.1:8000;
    server 127.0.0.1:8001;
    server 127.0.0.1:8002;
}

server {
    location / {
        proxy_pass http://emojievolution;
    }
}
```

## Troubleshooting

### Common Issues

1. **Ollama Connection Failed**
   ```bash
   # Check Ollama status
   curl http://localhost:11434/api/tags
   
   # Restart Ollama
   sudo systemctl restart ollama
   ```

2. **High Memory Usage**
   ```bash
   # Monitor memory
   htop
   
   # Adjust model size
   ollama pull llama2:7b  # Use smaller model
   ```

3. **Port Already in Use**
   ```bash
   # Find process using port
   sudo lsof -i :8000
   
   # Kill process
   sudo kill -9 <PID>
   ```

### Health Checks

```python
# health_check.py
import requests
import sys

def check_health():
    try:
        response = requests.get("http://localhost:8000/", timeout=5)
        if response.status_code == 200:
            print("✅ Application is healthy")
            return True
    except requests.exceptions.RequestException:
        print("❌ Application is unhealthy")
        return False

if __name__ == "__main__":
    sys.exit(0 if check_health() else 1)
```

## Environment-Specific Configurations

### Production Environment Variables

```env
# .env.production
OLLAMA_HOST=http://127.0.0.1:11434
OLLAMA_MODEL=llama2
API_HOST=127.0.0.1
API_PORT=8000
DEBUG=false
LOG_LEVEL=info
SSL_CERT_PATH=/etc/ssl/certs/cert.pem
SSL_KEY_PATH=/etc/ssl/private/key.pem
```

### Staging Environment

```env
# .env.staging
OLLAMA_HOST=http://staging-ollama:11434
OLLAMA_MODEL=llama2
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true
LOG_LEVEL=debug
```

---

**For additional support, check the application logs or create an issue on GitHub.**
