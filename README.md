# App template for organizations

An app for organizations (circles, calendar, projects and documents) whose data is stored in a collective Pod (a group on an ActivityPods Pod provider). The backend stores no business data, only its key and the URI of the collective Pod (in `data/`).

The app depends on features which are only available on the `next` branch of ActivityPods (`2.4.0-next.*` versions). Use a local Pod provider (see below) or the test Pod provider https://mypod.store (data may be wiped at any time).

## Requirements

- Node 24 and Yarn 1
- Docker

## Run the Pod provider

Not needed if you use https://mypod.store: set `VITE_POD_PROVIDER_URL=https://mypod.store` in `.env` and go to [Run the app](#run-the-app).

### With Docker

The `docker-compose.yml` file runs the Pod provider from the `activitypods/backend:next` and `activitypods/frontend:next` images (`next` branch of ActivityPods, groups enabled), with Oxigraph, Redis and Mailcatcher:

```bash
cd /MODELE_APP_ORGANISATION_REPO
docker compose up -d
```

The backend is available on http://localhost:3000 and the frontend on http://localhost:5000. The backend uses the host network, to reach the app on `localhost:4000` (Linux only). The data of the Pod provider is in `data/oxigraph`, `data/redis`, `data/jwt` and `data/uploads`.

To switch to the latest version of the images:

```bash
docker compose pull
docker compose up -d
```

### From the sources

To modify the Pod provider:

```bash
git clone -b next https://github.com/activitypods/activitypods.git
```

#### SemApps packages

Only needed to modify SemApps. Otherwise, skip this step and the `yarn run link-semapps-packages` commands below.

```bash
git clone -b next https://github.com/assemblee-virtuelle/semapps.git
```

```bash
cd /SEMAPPS_REPO
git checkout next
cd src/middleware
yarn install
yarn run link-all
cd ../frontend
yarn install
yarn run build # Also publishes the packages on Yalc
```

#### Backend

```bash
cd /ACTIVITYPODS_REPO
git checkout next
cd pod-provider
make start # Oxigraph, Redis, Mailcatcher...
cd backend
yarn install
yarn run link-semapps-packages
```

Groups must be enabled. Create a `.env.local` file in the `backend` directory:

```
SEMAPPS_ENABLE_GROUPS=true
```

Then:

```bash
yarn run dev
```

The backend is available on http://localhost:3000.

#### Frontend

```bash
cd /ACTIVITYPODS_REPO/pod-provider/frontend
yarn install
yarn run link-semapps-packages
yarn run dev
```

The frontend is available on http://localhost:5000.

## Run the app

```bash
cd /MODELE_APP_ORGANISATION_REPO
yarn install
yarn run dev
```

The default configuration (see `.env.example`) works with the local Pod provider. If needed, copy it to `.env`.

The backend needs Redis (`REDIS_URL`). If you use https://mypod.store, start the Redis server of the `docker-compose.yml` file alone: `docker compose up -d redis`.

The app is available on http://localhost:4000. Always use this URL, not the Vite port: the backend serves the client ID (`/app.json`) and the API.

## Deploy with Docker

```bash
docker build -t template-organization \
  --build-arg PUBLIC_URL=https://app.example.org \
  --build-arg VITE_POD_PROVIDER_URL=https://mypod.store \
  --build-arg VITE_LOCALE=fr \
  .
docker run -d -p 4000:4000 -v ./data:/data \
  -e PUBLIC_URL=https://app.example.org \
  -e REDIS_URL=redis://redis.example.org:6379 \
  template-organization
```

`PUBLIC_URL` is needed at build time (the client ID is generated with it) and at runtime. `VITE_POD_PROVIDER_URL` and `VITE_LOCALE` are only read at build time. The `/data` volume keeps the agent key and the configuration of the app. Redis keeps the users who registered the app, the webhooks and the job queues: use a persistent Redis server (`--appendonly yes`).

## Configure the app

As long as it is not configured, the app only shows a "not configured" message. Go to http://localhost:4000/configure:

1. **Pod provider**: keep `http://localhost:3000` and click on "Log in", or on "Create an account" if you don't have an account yet. The emails sent by the Pod provider can be read on http://localhost:1080.
2. **Collective Pod**: click on "Choose the collective Pod". You are redirected to the Pod provider, where you can choose a group you manage, or create a new one, with its ID and name already filled. You will be its owner.
3. **Authorization**: back on the app, give it a name and choose whether it is restricted to the members of the group, then click on "Authorize the app". You are redirected to the authorization screen of the Pod provider, which offers to register the app on the group. Accept.

The backend then checks that the WebID is a group and that the app is registered on it, then writes `data/app-storage.json`. You are redirected to the home page.

Once the app is configured, `/configure` redirects to the home page. To start over, stop the app and delete `data/app-storage.json` and `data/settings.json` (and `data/pending-storage.json` if it exists).

### Members

The other users must first be added to the group on the Pod provider, or join it if the group allows it. When they log in to the app, they are redirected to the authorization screen to register it on their own Pod.
