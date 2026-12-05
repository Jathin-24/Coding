n8n password: Y2VUeHT0O+Ko8EPkZUf+1wVPFhrOEr7XNiTBpZ6vkAY=
 
PostgreSQL Password: mpbKwkUZEY7HUZTRmh0sx5eZh8ig+UYQW3uRa+td7uQ=

# Create directories for N8N
mkdir -p ~/n8n_data/.n8n
mkdir -p ~/docker_apps

# Create .env file with configuration
# First, generate a strong password
N8N_PASSWORD=$(openssl rand -base64 32)

# Display it (save this somewhere safe!)
echo "Your N8N password: $N8N_PASSWORD"

# Create .env file
cat > ~/n8n_data/.env <<EOF
NODE_ENV=production
N8N_HOST=0.0.0.0
N8N_PORT=5678
N8N_PROTOCOL=http
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=$N8N_PASSWORD
DB_TYPE=sqlite
DB_SQLITE_DATABASE=/home/node/.n8n/database.sqlite
N8N_WEBHOOK_URL=http://localhost:5678/
GENERIC_FUNCTION_SHOW_ERRORS=true
EOF

# Set secure permissions (only owner can read)
chmod 600 ~/n8n_data/.env

# Verify password is saved
cat ~/n8n_data/.env | grep N8N_BASIC_AUTH_PASSWORD





