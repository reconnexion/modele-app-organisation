FROM node:24-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN yarn install --frozen-lockfile --ignore-engines && yarn cache clean

COPY . .

ARG VITE_POD_PROVIDER_URL
ARG VITE_LOCALE
ARG PUBLIC_URL
RUN yarn build

ENV NODE_ENV=production
ENV DATA_DIR=/data
ENV PORT=4000
EXPOSE 4000

CMD ["node", "backend/src/index.ts"]
