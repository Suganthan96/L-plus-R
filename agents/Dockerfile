# L+R agent server: watcher (every 30 s) + approvals / voice / x402 API on AGENT_PORT (8787).
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
ENV AGENT_PORT=8787
EXPOSE 8787
CMD ["npx", "tsx", "src/watcher.ts"]
