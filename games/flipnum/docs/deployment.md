# FlipNum Deployment Guide

## Systemd Service Setup

### Manual Service Installation

1. **Copy the service file:**
   ```bash
   sudo cp flipnum.service /etc/systemd/system/
   ```

2. **Reload systemd:**
   ```bash
   sudo systemctl daemon-reload
   ```

3. **Start the service:**
   ```bash
   sudo systemctl start flipnum
   ```

4. **Enable on boot:**
   ```bash
   sudo systemctl enable flipnum
   ```

5. **Check status:**
   ```bash
   sudo systemctl status flipnum
   ```

6. **View logs:**
   ```bash
   sudo journalctl -u flipnum -f
   ```

### Quick Deploy Script

Run the deployment script for automated setup:
```bash
./deploy.sh
```

### Service Configuration

The service runs with the following settings:
- **User**: www-data
- **Working Directory**: /var/www/flipnum
- **Port**: 8000
- **Host**: 0.0.0.0 (accessible from all interfaces)
- **Auto-restart**: Yes (after 3 seconds)

### Firewall Settings

If using ufw firewall:
```bash
sudo ufw allow 8000
```

### Access the Game

Once deployed, the game is available at:
- Local: http://localhost:8000
- Network: http://[SERVER_IP]:8000

### Service Management Commands

```bash
# Start service
sudo systemctl start flipnum

# Stop service
sudo systemctl stop flipnum

# Restart service
sudo systemctl restart flipnum

# Disable on boot
sudo systemctl disable flipnum

# Check if service is running
sudo systemctl is-active flipnum
```
