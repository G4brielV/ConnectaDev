FROM node:22-slim

WORKDIR /app

# Certificados TLS e OpenSSL usados pelo Prisma e pelo Postgres (Neon)
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

# Evita baixar o Chromium do Puppeteer no build da imagem
ENV PUPPETEER_SKIP_DOWNLOAD=true

# Copia manifestos e schema do Prisma antes do código para aproveitar cache do Docker
COPY backend/package.json backend/package-lock.json backend/prisma.config.ts ./
COPY backend/prisma ./prisma

# Instala dependências (incluindo tsx e Prisma CLI) e gera o Prisma Client via postinstall
RUN npm ci --include=dev

# Copia código-fonte e configuração do TypeScript
COPY backend/tsconfig.json ./
COPY backend/src ./src

ENV NODE_ENV=production
EXPOSE 3000

# Sincroniza o schema com a DATABASE_URL em runtime e inicia o servidor Fastify
CMD ["sh", "-c", "./node_modules/.bin/prisma db push && exec ./node_modules/.bin/tsx src/server.ts"]
