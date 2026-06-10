FROM node:18-alpine AS development

WORKDIR /usr/src/app

COPY package*.json ./
COPY yarn.lock .

RUN yarn install --dev

COPY . .

RUN yarn run build

FROM node:18-alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

RUN apk update && apk add --no-cache curl netcat-openbsd


WORKDIR /usr/src/app

COPY package*.json ./
COPY yarn.lock ./

RUN yarn install --production

COPY . .

COPY --from=development /usr/src/app/dist ./dist

CMD ["node", "dist/main"]
