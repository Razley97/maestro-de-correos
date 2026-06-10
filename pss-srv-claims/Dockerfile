# Use the node:18-alpine base image
FROM node:18-alpine AS development

WORKDIR /usr/src/app

COPY package*.json ./
COPY yarn.lock .

RUN yarn install --dev

COPY . .

RUN yarn run build

FROM node:18-alpine AS production

ENV TZ=America/Santiago
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

COPY package*.json ./
COPY yarn.lock ./

RUN yarn install --production

COPY . .

COPY --from=development /usr/src/app/dist ./dist

# Install necessary packages for Puppeteer and Chromium
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    bash \
    dbus \
    alsa-lib \
    gtk+3.0 \
    adwaita-icon-theme \
    libstdc++ \
    libx11 \
    libxcb \
    libxcomposite \
    libxext \
    libxrender \
    libxdamage \
    libxrandr \
    libxi \
    libxtst \
    libxfixes \
    libc6-compat \
    pango \
    && ln -sf /usr/bin/chromium-browser /usr/bin/chromium \
    && rm -rf /var/cache/apk/*


# Tell Puppeteer to skip installing Chrome. We'll be using the installed package.
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

CMD ["node", "dist/main"]
