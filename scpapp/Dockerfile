# FROM node:20-alpine AS build
# WORKDIR /home/app/

# # Copy only package files first to leverage Docker cache
# COPY package*.json ./
# RUN npm install

# # Copy the rest of the source code
# COPY . .

# # Install Angular CLI and build
# RUN npm install -g @angular/cli@19.2.15
# RUN ng build

# # --- Final Stage ---
# FROM nginx:stable-alpine-slim

# # Copy the build artifacts
# COPY --from=build /home/app/dist/scpapp/browser/ /usr/share/nginx/html
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# EXPOSE 80

FROM node:20-alpine AS build
ARG ANGULAR_CONFIGURATION=production
COPY . /home/app/
RUN npm install -g @angular/cli@19.2.15
WORKDIR /home/app/
RUN npm install && ng build --configuration=${ANGULAR_CONFIGURATION}

FROM nginx:stable-alpine-slim
COPY --from=build /home/app/dist/scpapp/browser/ /usr/share/nginx/html
COPY --from=build /home/app/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
