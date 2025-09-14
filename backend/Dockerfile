# Gunakan image Node yang ringan
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy file dependency
COPY package*.json ./

# Install dependency
RUN npm install

# Copy semua source code
COPY . .

# Build NestJS (output ke folder dist)
RUN npm run build

# --- Stage 2: Runtime ---
FROM node:18-alpine

WORKDIR /app

# Copy hanya hasil build dan node_modules
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package*.json ./

# Jalankan app NestJS
CMD ["node", "dist/main.js"]

# Expose port
EXPOSE 5000