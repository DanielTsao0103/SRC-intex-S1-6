FROM node:26-bookworm-slim AS frontend
WORKDIR /src/prototype
COPY prototype/package*.json ./
RUN npm ci
COPY prototype/ ./
RUN npm run build

FROM node:26-bookworm-slim AS web
ENV NODE_ENV=production PORT=5000
WORKDIR /app
COPY deploy/beanstalk/package*.json ./
RUN npm ci --omit=dev
COPY deploy/beanstalk/*.mjs ./
COPY deploy/beanstalk/certs/us-west-1-bundle.pem ./certs/
COPY prototype/src/editor/model.ts prototype/src/editor/elementLayout.ts prototype/src/editor/registryData.ts ./editor/
COPY --from=frontend /src/prototype/dist/ ./dist/
USER node
EXPOSE 5000
CMD ["node", "server.mjs"]

FROM postgres:18-bookworm AS database
WORKDIR /staging
COPY ops/database/create.sql ops/database/runtime-grants.sql ops/database/prepare-owner.psql ./
COPY ops/database/001-install-staff-auth.sql ops/database/002-install-staff-cognito.sql ./
COPY deploy/beanstalk/certs/us-west-1-bundle.pem ./
COPY deploy/staff-staging/install-database.sh ./
USER postgres
ENTRYPOINT ["bash", "/staging/install-database.sh"]
