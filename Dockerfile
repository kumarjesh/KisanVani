# KisanVani - Multilingual Voice Agricultural Assistant
# Production Dockerfile for Evaluator Single-Command Start
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install all dependencies (including devDependencies required for Vite build)
RUN npm install

# Copy complete project source code and assets
COPY . .

# Build the production React bundle to /app/dist
RUN npm run build

# Expose port 3000
EXPOSE 3000

# Run Vite production preview bound to 0.0.0.0:3000
CMD ["npm", "run", "preview"]
