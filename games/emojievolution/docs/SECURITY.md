# Security Guidelines for Emoji Evolution

## Overview

This document outlines security best practices for developing, deploying, and maintaining the Emoji Evolution game. While the application is designed for local use with minimal security risks, following these guidelines ensures safe deployment and protects user data.

## Security Architecture

### Threat Model

As a local single-player game, Emoji Evolution has a limited attack surface:

- **Local Network Access**: Application accessible on local network
- **Ollama Integration**: Local LLM service communication
- **Static File Serving**: Web assets served to browser
- **User Input Handling**: Emoji sequences and interactions

### Security Boundaries

```
┌─────────────────────────────────────────────────────────┐
│                    Security Zone                        │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   Browser   │    │  FastAPI    │    │   Ollama    │  │
│  │   Client    │◄──►│   Backend   │◄──►│   Local     │  │
│  │             │    │             │    │     LLM     │  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Credential Protection

### Environment Variables

Never hardcode sensitive information. Use environment variables:

```bash
# Example .env file (DO NOT commit to version control)
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama2
API_HOST=0.0.0.0
API_PORT=8000
```

### .gitignore Configuration

Ensure `.gitignore` prevents credential leaks:

```gitignore
# Credentials and secrets
.env
.env.local
.env.production
*.key
*.pem
config/secrets/
credentials/

# Ollama models (if stored locally)
ollama_models/
```

## API Security

### Input Validation

#### Frontend Validation
```javascript
// Sanitize user input before processing
function sanitizeEmojiSequence(sequence) {
    return sequence.filter(emoji => 
        typeof emoji === 'string' && 
        emoji.length <= 2 && 
        /^[\p{Emoji}]/u.test(emoji)
    );
}
```

#### Backend Validation
```python
from pydantic import BaseModel, validator
from typing import List

class PuzzleSubmission(BaseModel):
    sequence: List[str]
    
    @validator('sequence')
    def validate_sequence(cls, v):
        if len(v) > 10:
            raise ValueError('Sequence too long')
        for emoji in v:
            if not isinstance(emoji, str) or len(emoji) > 2:
                raise ValueError('Invalid emoji format')
        return v
```

### Rate Limiting

Implement rate limiting for API endpoints:

```python
from fastapi import HTTPException, Request
from time import time
from collections import defaultdict

# Simple in-memory rate limiter
rate_limiter = defaultdict(list)

async def rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host
    now = time()
    
    # Clean old requests
    rate_limiter[client_ip] = [
        timestamp for timestamp in rate_limiter[client_ip]
        if now - timestamp < 60  # 1 minute window
    ]
    
    if len(rate_limiter[client_ip]) > 100:  # 100 requests per minute
        raise HTTPException(status_code=429, detail="Too many requests")
    
    rate_limiter[client_ip].append(now)
    response = await call_next(request)
    return response
```

## Ollama Security

### Local Network Isolation

Configure Ollama to bind only to localhost:

```bash
# Default secure configuration
OLLAMA_HOST=127.0.0.1:11434 ollama serve

# Avoid exposing to external networks
# DO NOT use: OLLAMA_HOST=0.0.0.0:11434
```

### Model Security

- Use trusted models from official sources
- Regularly update models for security patches
- Monitor model outputs for unexpected behavior

### Network Security

```python
# Verify Ollama is running locally
import requests

def verify_ollama_security():
    try:
        response = requests.get("http://localhost:11434/api/tags", timeout=5)
        if response.status_code == 200:
            return True
    except requests.exceptions.ConnectionError:
        return False
    return False
```

## Frontend Security

### Cross-Site Scripting (XSS) Prevention

```javascript
// Safe DOM manipulation
function updateFeedback(feedback) {
    const feedbackElement = document.getElementById('feedback');
    // Sanitize HTML before injection
    feedbackElement.textContent = feedback;  // Use textContent, not innerHTML
}

// If HTML is needed, use a sanitizer
function updateFeedbackHTML(feedback) {
    const feedbackElement = document.getElementById('feedback');
    const sanitized = DOMPurify.sanitize(feedback);
    feedbackElement.innerHTML = sanitized;
}
```

### Content Security Policy

Add CSP headers in FastAPI:

```python
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["localhost", "127.0.0.1", "*.local"]
)

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline'; "
        "connect-src 'self' http://localhost:11434"
    )
    return response
```

## Deployment Security

### Production Configuration

```python
# production.py
import os
from pydantic import BaseSettings

class ProductionSettings(BaseSettings):
    # API Configuration
    api_host: str = "127.0.0.1"  # Bind to localhost only
    api_port: int = 8000
    debug: bool = False
    
    # Ollama Configuration
    ollama_host: str = "http://127.0.0.1:11434"
    
    # Security
    secret_key: str = os.urandom(32)
    
    class Config:
        env_file = ".env.production"
        env_file_encoding = "utf-8"

settings = ProductionSettings()
```

### Docker Security

```dockerfile
# Use non-root user
FROM python:3.11-slim

RUN groupadd -r appuser && useradd -r -g appuser appuser

# Copy and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .
RUN chown -R appuser:appuser /app

USER appuser
EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000"]
```

## Monitoring and Logging

### Security Logging

```python
import logging
from datetime import datetime

# Configure security logging
security_logger = logging.getLogger('security')
security_handler = logging.FileHandler('security.log')
security_handler.setFormatter(
    logging.Formatter('%(asctime)s - %(security)s - %(message)s')
)
security_logger.addHandler(security_handler)

async def log_security_event(event: str, details: dict):
    security_logger.warning(f"{event}: {details}")
```

### Audit Trails

Log important security events:

- Failed validation attempts
- Unusual request patterns
- Ollama connection failures
- Error conditions and exceptions

## Development Security

### Secure Development Practices

1. **Code Review**: All changes should be reviewed for security implications
2. **Dependency Updates**: Regularly update dependencies for security patches
3. **Secret Management**: Never commit secrets to version control
4. **Testing**: Include security tests in CI/CD pipeline

### Pre-commit Security Checks

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/PyCQA/bandit
    rev: '1.7.4'
    hooks:
      - id: bandit
        args: ['-r', '.']
        
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.4.0
    hooks:
      - id: check-added-large-files
      - id: detect-private-key
      - id: detect-aws-credentials
```

## Incident Response

### Security Incident Checklist

1. **Identification**
   - Monitor logs for unusual activity
   - Check for unauthorized access attempts
   - Verify Ollama service integrity

2. **Containment**
   - Stop the application if compromised
   - Isolate affected systems
   - Preserve evidence

3. **Recovery**
   - Update credentials if exposed
   - Patch vulnerabilities
   - Restore from clean backup

4. **Post-Incident**
   - Document lessons learned
   - Update security measures
   - Review monitoring capabilities

## Compliance

### Data Protection

- No personal data collection
- No external API calls
- Local processing only
- No data persistence required

### Privacy Considerations

- Game sequences are not stored
- No user tracking or analytics
- Local storage only for game state
- No cookies or tracking mechanisms

## Best Practices Summary

1. **Never commit credentials or API keys**
2. **Keep dependencies updated**
3. **Use environment variables for configuration**
4. **Implement proper input validation**
5. **Monitor application logs**
6. **Use HTTPS in production**
7. **Follow principle of least privilege**
8. **Regular security audits and reviews**

## Resources

- [OWASP Web Security Guidelines](https://owasp.org/)
- [FastAPI Security Documentation](https://fastapi.tiangolo.com/tutorial/security/)
- [Ollama Security Best Practices](https://github.com/ollama/ollama)
- [Python Security Best Practices](https://python-security.readthedocs.io/)

---

**Security is everyone's responsibility. Follow these guidelines to ensure a safe gaming experience.**
