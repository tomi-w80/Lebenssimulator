# Lebenssimulator – App und Abgleich-Dienst in einem kleinen Node.js-Server (ohne Root-Rechte, Port 8088).
# Spielstände für den Abgleich zwischen Geräten liegen in /data (im Compose als Volume eingehängt).
FROM node:22-alpine

ENV NODE_ENV=production PORT=8088 APP_ROOT=/app/dist DATA_DIR=/data
WORKDIR /app
COPY server/ /app/server/
COPY dist/ /app/dist/
RUN mkdir -p /data/sync && chown -R node:node /data

USER node
EXPOSE 8088
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8088/healthz || exit 1
CMD ["node", "/app/server/server.js"]
