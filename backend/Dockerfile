FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache postgresql-client
COPY package*.json ./
RUN npm install
COPY . .
# Prisma generate only needs syntactically valid URLs at build time.
ENV DATABASE_URL=postgresql://postgres:postgres@localhost:5432/teralead
ENV DIRECT_URL=postgresql://postgres:postgres@localhost:5432/teralead
RUN chmod +x scripts/start.sh && npm run prisma:generate && npm run build
EXPOSE 4000
CMD ["./scripts/start.sh"]
