# ---- Build Stage ----
FROM node:22-alpine AS build

# Set working directory
WORKDIR /app

# Copy package files and install deps
COPY package*.json ./
RUN npm ci

# Copy project files and build
COPY . .
RUN npm run build

# ---- Run Stage ----
FROM nginx:alpine

# Copy built files to nginx html folder
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Default nginx command
CMD ["nginx", "-g", "daemon off;"]
