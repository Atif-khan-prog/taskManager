
# Build React application
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# Serve production build using Nginx
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
ENV BACKEND_HOST=127.0.0.1
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
