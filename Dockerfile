# ==============================================================================
# Production Dockerfile for VPstore (Pre-built Local Standalone)
# ==============================================================================
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Setup secure non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy static assets and pre-built standalone server output
COPY public ./public
COPY --chown=nextjs:nodejs .next/standalone ./
COPY --chown=nextjs:nodejs .next/static ./.next/static

# Ensure local storage and upload directories exist and have write permission
RUN mkdir -p ./data ./public/uploads && chown -R nextjs:nodejs ./data ./public

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
