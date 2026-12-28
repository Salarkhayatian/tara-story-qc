FROM node:22-bookworm-slim
WORKDIR /app
# Use the CPU ONNX Runtime bundled with the package.
ENV ONNXRUNTIME_NODE_INSTALL=skip
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/qc/package.json packages/qc/
RUN npm ci
COPY tsconfig.base.json ./
COPY apps ./apps
COPY packages ./packages
# OCR models ship in packages/qc/assets/ocr. Fail the build if OCR cannot run.
RUN npm run check-ocr -w @story-qc/qc
ENV NODE_ENV=production
ENV DATA_DIR=/data/archive
ENV HOST=0.0.0.0
ENV PORT=8765
ENV WEB_ROOT=/app/apps/web/dist
ENV VISUAL_QC_ADAPTER=logo
EXPOSE 8765
WORKDIR /app/apps/api
CMD ["npx", "tsx", "src/index.ts"]
