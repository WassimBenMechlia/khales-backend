# Use official Node.js LTS image
FROM node:20-alpine

WORKDIR /app

COPY package.json tsconfig.json ./
RUN npm ci --only=production || npm install --production

COPY src ./src
RUN npm install --only=development && npm run build && rm -rf node_modules && npm ci --only=production || true

EXPOSE 3000
ENV PORT=3000

CMD ["node", "dist/index.js"]
