FROM node:18-alpine

# Install system dependencies
RUN apk add --no-cache \
    supervisor \
    sqlite

WORKDIR /app

# Copy all application files
COPY app1 /app/app1
COPY app2 /app/app2
COPY frontend /app/frontend

# Install dependencies for app1
WORKDIR /app/app1
RUN npm install --omit=dev

# Install dependencies for app2
WORKDIR /app/app2
RUN npm install --omit=dev

# Install dependencies for frontend
WORKDIR /app/frontend
RUN npm install express http-proxy-middleware --omit=dev

# Create data directory for databases
RUN mkdir -p /data

# Create a non-root user (UID 1000) and fix ownership so the image can run
# with `runAsNonRoot: true` in Kubernetes templates.
RUN addgroup appuser \
    && adduser -D -G appuser appuser \
    && mkdir -p /tmp/supervisor \
    && chown -R appuser:appuser /app /data /tmp /tmp/supervisor
ENV SUPERVISOR_LOGDIR=/tmp/supervisor

USER appuser

# Copy supervisor configuration
COPY supervisord.conf /etc/supervisord.conf

# Expose port
EXPOSE 8080

# Set environment variables
ENV NODE_ENV=production
ENV APP1_PORT=3001
ENV APP2_PORT=3002
ENV DB1_PATH=/data/app1.db
ENV DB2_PATH=/data/app2.db

# Copy entrypoint script and set as entrypoint
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]
