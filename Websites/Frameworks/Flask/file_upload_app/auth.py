from functools import wraps
from flask import session, redirect, url_for, request
from werkzeug.security import check_password_hash
import os

# Environment variables
USERNAME = os.environ.get('USERNAME', 'admin')
PASSWORD_HASH = os.environ.get('PASSWORD_HASH')

def validate_login(username, password):
    """Check if provided credentials match stored hash."""
    return username == USERNAME and check_password_hash(PASSWORD_HASH, password)

def login_required(f):
    """Decorator to protect routes with login authentication."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('logged_in'):
            return redirect(url_for('login', next=request.url))
        return f(*args, **kwargs)
    return decorated_function
