# Base image
FROM node:20

# Working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Expose Next.js port
EXPOSE 3000

# Run Next.js in dev mode
CMD ["npm", "run", "dev"]
