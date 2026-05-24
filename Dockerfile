# syntax=docker/dockerfile:1

# ── Stage 1: build static site ──────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.js ./
COPY src ./src

RUN npm run build

# ── Stage 2: serve with nginx ───────────────────────────────
FROM nginx:1.27-alpine AS production

LABEL org.opencontainers.image.title="eya-london-adventure"
LABEL org.opencontainers.image.description="Fatfouta's London Adventure — static game for Eya"

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
