# build stage
FROM node:20-alpine AS build

WORKDIR /app

# dépendances
COPY package*.json ./
RUN npm install

# code source
COPY . .

# build production
RUN npm run build


# serve stage
FROM nginx:alpine

# copie build vers nginx
COPY --from=build /app/dist /usr/share/nginx/html

# config SPA (important pour React Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]