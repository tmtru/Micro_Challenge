FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

ENV PORT=3002
ENV DB_PATH=/data/app2.db

EXPOSE 3002

CMD ["node", "index.js"]
