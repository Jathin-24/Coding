ROOT ACCESS : "ssh root@72.61.236.122"

PASSWORD FOR ROOT OF THE SERVER: "4&GsR9Me#FZrWdI0G?#R"

## update an upgrade the machine

```
apt update && apt upgrade -y

```

## Set timezone

timedatectl set-timezone Asia/Kolkata


## created new admin user 

sysadmin

to access it:
ssh sysadmin@72.61.236.122

# Add to sudo group
usermod -aG sudo sysadmin

# Verify
id sysadmin

# Test (open NEW terminal, keep root open)
ssh sysadmin@72.61.236.122
sudo whoami
# Should return "root"


Step 3: SSH Key Authentication
On your LOCAL machine (your computer, NOT the VPS):

# Generate SSH key (if you don't already have one)
ssh-keygen -t ed25519 -C "your-email@example.com"

# Press Enter to save to default location (~/.ssh/id_ed25519)
# Enter a passphrase (recommended) or press Enter for no passphrase
# Enter passphrase again

# Copy the key to your VPS
ssh-copy-id sysadmin@your-vps-ip
# Enter your sysadmin password when prompted


Once key login works, let's secure SSH:
On the VPS (as sysadmin):

# Edit SSH config
sudo nano /etc/ssh/sshd_config
```

**Find and change these lines** (use Ctrl+W to search):
```
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
ChallengeResponseAuthentication no
UsePAM yes
X11Forwarding no
MaxAuthTries 3


# Restart SSH with correct service name
sudo systemctl restart ssh


Step 4: Firewall Setup (UFW)
On VPS (as sysadmin):

# Install UFW
sudo apt install ufw -y

# Set default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# CRITICAL: Allow SSH FIRST (before enabling firewall!)
sudo ufw allow 22/tcp comment 'SSH'

# Allow web traffic
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'

# Enable firewall
sudo ufw enable
# Type 'y' and press Enter when prompted

# Verify status
sudo ufw status verbose
```

**You should see:**
```
Status: active

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW IN    Anywhere                  # SSH
80/tcp                     ALLOW IN    Anywhere                  # HTTP
443/tcp                     ALLOW IN    Anywhere                  # HTTPS



Step 5: Fail2Ban (Brute Force Protection)
# Install Fail2Ban
sudo apt install fail2ban -y

# Create local config
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local

# Edit configuration
sudo nano /etc/fail2ban/jail.local


Find the [DEFAULT] section and modify:

[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 3

Find the [sshd] section and ensure it says:

[sshd]
enabled = true
port = 22
logpath = /var/log/auth.log
maxretry = 3


Save and exit (Ctrl+X, Y, Enter)


# Start and enable Fail2Ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Check status
sudo fail2ban-client status
sudo fail2ban-client status sshd

Step 6: Automatic Security Updates


# Install unattended-upgrades
sudo apt install unattended-upgrades apt-listchanges -y

# Configure
sudo dpkg-reconfigure -plow unattended-upgrades

Select "Yes" when prompted


# Edit config for security
sudo nano /etc/apt/apt.conf.d/50unattended-upgrades
```

**Find and uncomment/modify these lines:**
```
Unattended-Upgrade::Automatic-Reboot "false";
Unattended-Upgrade::Remove-Unused-Kernel-Packages "true";
Unattended-Upgrade::Remove-Unused-Dependencies "true";

Save and exit (Ctrl+X, Y, Enter)


# Test configuration
sudo unattended-upgrades --dry-run --debug

Step 7: Install Essential Security Tools

# Install security and monitoring tools
sudo apt install -y \
  htop \
  ncdu \
  iotop \
  net-tools \
  curl \
  wget \
  git \
  vim \
  rsync \
  lynis

# Run security audit
sudo lynis audit system --quick


# Test configuration
sudo fail2ban-client -t

# Restart Fail2Ban
sudo systemctl restart fail2ban

# Check status
sudo fail2ban-client status
sudo fail2ban-client status sshd
```

**Should now show:**
```
Status for the jail: sshd
|- Filter
|  |- Currently failed: 0
|  |- Total failed:     0
|  `- File list:        /var/log/auth.log
`- Actions
   |- Currently banned: 0
   |- Total banned:     0
   `- Banned IP list:


   Step 8: Install Tailscale (Secure Private Network)
This creates a private encrypted network so only YOU can access Ollama and other services.

# Install Tailscale
curl -fsSL https://tailscale.com/install.sh | sh

# Connect to Tailscale network
sudo tailscale up

# You'll see a URL - open it in your browser to authenticate
# Login with Google/GitHub/email to authorize this device


sysadmin@srv1360471:~$ sudo tailscale up

To authenticate, visit:

        https://login.tailscale.com/a/18c5988a018932

Success.
## sysadmin@srv1360471:~$ tailscale ip -4
100.90.192.52

# Get your Tailscale IP
tailscale ip -4


Step 9: Create Service Users & Directory Structure

# Create isolated system users for each service
sudo adduser --system --group --disabled-login ollama
sudo adduser --system --group --disabled-login openclaw
sudo adduser --system --group --disabled-login n8n
sudo adduser --system --group --disabled-login webapps

# Create directory structure
sudo mkdir -p /opt/apps/{ollama,openclaw,n8n,webapps,shared}
sudo mkdir -p /var/log/apps

# Set ownership
sudo chown ollama:ollama /opt/apps/ollama
sudo chown openclaw:openclaw /opt/apps/openclaw
sudo chown n8n:n8n /opt/apps/n8n
sudo chown webapps:webapps /opt/apps/webapps
sudo chown sysadmin:sysadmin /opt/apps/shared

# Set permissions (750 = owner read/write/execute, group read/execute, others none)
sudo chmod 750 /opt/apps/ollama
sudo chmod 750 /opt/apps/openclaw
sudo chmod 750 /opt/apps/n8n
sudo chmod 750 /opt/apps/webapps
sudo chmod 755 /opt/apps/shared

# Verify structure
ls -la /opt/apps/
```

**You should see:**
```
drwxr-x---  2 ollama    ollama    4096 ... ollama
drwxr-x---  2 openclaw  openclaw  4096 ... openclaw
drwxr-x---  2 n8n       n8n       4096 ... n8n
drwxr-x---  2 webapps   webapps   4096 ... webapps
drwxr-xr-x  2 sysadmin  sysadmin  4096 ... shared


Step 10: Install Docker (Secure)

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add sysadmin to docker group
sudo usermod -aG docker sysadmin

# Configure Docker security
sudo nano /etc/docker/daemon.json


Add this content:

{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "userland-proxy": false,
  "no-new-privileges": true,
  "live-restore": true
}

Save and exit (Ctrl+X, Y, Enter)


# Restart Docker
sudo systemctl restart docker

# Enable Docker to start on boot
sudo systemctl enable docker

# Log out and back in for group membership to take effect
exit

Now SSH back in:

ssh sysadmin@your-vps-ip

Test Docker:

# Test Docker (should work without sudo now)
docker run hello-world

# Clean up test container
docker system prune -f

Step 11: Install Ollama (Secure - Tailscale Only)

# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Configure Ollama to ONLY listen on Tailscale IP
sudo systemctl edit ollama.service

Add this content (replace with your Tailscale IP):

[Service]
Environment="OLLAMA_HOST=100.90.192.52:11434"
User=ollama
Group=ollama
MemoryMax=6G
CPUQuota=200%

Save and exit (Ctrl+X, Y, Enter)

# Reload systemd and restart Ollama
sudo systemctl daemon-reload
sudo systemctl restart ollama

# Check Ollama status
sudo systemctl status ollama
# Press 'q' to exit


if there are errors then run the following commands

# Create home directory for ollama user
sudo mkdir -p /home/ollama
sudo chown ollama:ollama /home/ollama

# Edit the systemd override again
sudo systemctl edit ollama.service

replace the content with this

[Service]
Environment="OLLAMA_HOST=100.90.192.52:11434"
Environment="HOME=/home/ollama"
User=ollama
Group=ollama
MemoryMax=6G
CPUQuota=200%
WorkingDirectory=/home/ollama

save and exit

# Reload and restart
sudo systemctl daemon-reload
sudo systemctl restart ollama

# Check status (should be active now)
sudo systemctl status ollama
# Verify Ollama is listening on Tailscale IP only
sudo netstat -tulpn | grep 11434
# Should show: 100.90.192.52:11434 (NOT 0.0.0.0:11434)