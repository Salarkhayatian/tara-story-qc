FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/qc/package.json packages/qc/
# The panel does not use OCR, so install only the web workspace.
RUN npm ci -w @story-qc/web
COPY tsconfig.base.json ./
COPY apps/web ./apps/web
RUN npm run build -w @story-qc/web

FROM nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
