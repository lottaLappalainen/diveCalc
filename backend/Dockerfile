FROM node:22-alpine

WORKDIR /app

# Install workspace deps once (faster rebuilds)
COPY package*.json ./
RUN npm ci

# Copy backend code (and migrations)
COPY backend ./backend

EXPOSE 3000

# Start backend; it should run migrations on boot (via MigrationRunner)
CMD ["node", "backend/main.js"]
