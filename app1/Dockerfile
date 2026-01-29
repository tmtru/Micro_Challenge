FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

ENV PORT=3001
ENV DB_PATH=/data/app1.db

EXPOSE 3001

CMD ["node", "index.js"]
