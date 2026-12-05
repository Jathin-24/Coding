#!/usr/bin/env python3
"""
Simple script to start the FastAPI chat server
"""
import uvicorn

if __name__ == "__main__":
    print("🚀 Starting Real-time Chat Server...")
    print("📱 Open your browser and go to: http://localhost:8000")
    print("🔄 Press CTRL+C to stop the server")
    print("-" * 50)
    
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level="info"
    )
