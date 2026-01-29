FROM node:22-alpine

WORKDIR /app

# Install deps with caching
COPY package*.json ./
RUN npm ci

# Copy frontend sources and Vite config
COPY frontend ./frontend
# Copy public assets to /app/public
COPY public ./public
COPY vite.config.js ./

EXPOSE 5173

# Vite dev server (Compose passes VITE_* env)
CMD ["npm", "run", "dev"]
