#!/bin/bash
# build-and-run.sh - Build and run single Docker container

echo "🔧 Building CTF Microservices (Single Container)"
echo "================================================"

# Build the image
docker build -t ctf-microservices:latest .

echo ""
echo "🚀 Starting container..."

# Run the container
docker run -d \
  --name ctf-challenge \
  -p 8080:8080 \
  -v ctf_data:/data \
  ctf-microservices:latest

echo ""
echo "⏳ Waiting for services to start..."
sleep 5

echo ""
echo "✅ Container started!"
echo ""
echo "Access the challenge at: http://localhost:8080"
echo ""
echo "Commands:"
echo "  - View logs:        docker logs -f ctf-challenge"
echo "  - Stop container:   docker stop ctf-challenge"
echo "  - Remove container: docker rm -f ctf-challenge"
echo "  - Check status:     docker ps | grep ctf-challenge"
echo ""
