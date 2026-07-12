FROM node:20-alpine AS builder
WORKDIR /app

# allow injecting Vite env vars at build time
ARG VITE_GOOGLE_CLIENT_ID=""
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}

# install deps
COPY package.json package-lock.json* ./
RUN npm ci --prefer-offline --no-audit --progress=false

# build frontend
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
