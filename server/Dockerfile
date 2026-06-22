FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=development
COPY . .
RUN npm run build
CMD ["node", "dist/main.js"]