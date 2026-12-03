# HSTN-XX development

```bash
npm install
cp deploy/.env.example apps/server/.env
npm run dev
```

Build and test:

```bash
npm run build
npm test
```

Docker:

```bash
cp deploy/.env.example apps/server/.env
docker compose -f deploy/docker-compose.yml up --build
```
