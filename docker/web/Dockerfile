FROM node:22 AS node-build

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
COPY vendor/pnpm-store ./vendor/pnpm-store
COPY vendor/npm ./vendor/npm

RUN npm install -g ./vendor/npm/pnpm_tgz/pnpm-10.33.0.tgz --prefix vendor/npm/pnpm_bin/

RUN ./vendor/npm/pnpm_bin/bin/pnpm install --offline --frozen-lockfile --prod --store-dir vendor/pnpm-store

FROM node:22

WORKDIR /app

COPY --from=node-build /app/node_modules ./node_modules

RUN apt-get update && apt-get install --no-install-recommends --yes \
  python3.11                                                        \
  python3.11-venv                                                   \
  python3.11-dev                                                    \
  python3-pip                                                       \
  && apt-get clean                                                  \
  && rm -rf /var/lib/apt/lists/*                                    \
  && rm -rf /usr/share/doc/* /usr/share/man/*

COPY requirements.txt .
COPY vendor/dist ./vendor/dist

RUN python3 -m venv /opt/venv
#RUN /opt/venv/bin/pip install --disable-pip-version-check --no-cache-dir --no-deps --require-hashes -r requirements.txt
RUN /opt/venv/bin/pip install --no-index --find-links vendor/dist --only-binary=:all: --require-hashes -r requirements.txt
ENV PATH="/opt/venv/bin:$PATH"

COPY . .

RUN make

CMD [ "node", "server.js", "8080", "economoose-mongo", "27017" ]

