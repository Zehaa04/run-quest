FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=development

COPY . .

CMD ["npm", "run", "start:dev"]