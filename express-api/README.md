# Express API - Documentation OpenAPI, tests et Docker

API REST Express (produits et catégories) avec authentification JWT et rôles user/admin, documentée avec OpenAPI et conteneurisée. Fait partie du monorepo du Lab 11, voir le README à la racine.

## Contenu

- Node.js 20, Express 4, mysql2, bcrypt, jsonwebtoken
- Spécification `openapi.yaml` (OpenAPI 3.0.3) servie par swagger-ui-express, assemblée par swagger-jsdoc et yamljs
- Recherche, filtres, tri et pagination sur les produits, création produit + catégorie en transaction
- Tests Jest + Supertest avec couche base de données simulée

## Lancer

Avec Docker, depuis la racine du monorepo : `docker compose up --build express-api mysql`

En local (MySQL requis, base `product_db`, schéma `database/schema.sql` et données `database/seed.sql`) :

```bash
cp .env.example .env
npm install
npm start
```

## Documentation

- Swagger UI : http://localhost:3000/api-docs
- Spécification : http://localhost:3000/api-docs.json
- Santé : http://localhost:3000/health

## Endpoints

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh` | Public |
| GET, DELETE | `/api/auth/me` | Authentifié |
| GET | `/api/products`, `/api/products/{id}` | Public |
| POST | `/api/products`, `/api/products/with-category` | Authentifié |
| PUT, PATCH, DELETE | `/api/products/{id}` | admin |
| GET | `/api/categories`, `/api/categories/{id}` | Public |
| POST | `/api/categories` | Authentifié |
| PUT, PATCH, DELETE | `/api/categories/{id}` | admin |

Compte de démonstration seedé : `admin@example.com` / `Admin123!`.

## Tests

```bash
npm test
```
