# ---- Build stage ----
FROM node:26-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma.config.ts ./
COPY prisma ./prisma
# Prisma 7: the client is generated as TypeScript into src/generated/prisma
# and compiled into dist/ by tsc below.
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---- Runtime stage ----
FROM node:26-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# The Prisma schema engine (prisma migrate deploy) needs openssl on alpine
RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Only for `prisma migrate deploy` at startup (config + schema + migrations);
# the generated client is already compiled into dist/.
COPY prisma.config.ts ./
COPY prisma ./prisma

COPY --from=builder /app/dist ./dist

EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/index.js"]
