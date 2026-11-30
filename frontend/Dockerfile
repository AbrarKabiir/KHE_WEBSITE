FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG KHE_API_ORIGIN=http://api:8080
ARG KHE_PUBLIC_ORIGIN=
ENV KHE_PUBLIC_ORIGIN=$KHE_PUBLIC_ORIGIN
ENV KHE_API_ORIGIN=$KHE_API_ORIGIN NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --omit=dev
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app /app
USER node
EXPOSE 3000
CMD ["npm","run","start","--","-H","0.0.0.0"]
