# Lab 11 - Documentation, tests et conteneurisation des API REST avec OpenAPI, Postman et Docker

Monorepo qui regroupe les trois API produits des labs précédents, chacune documentée avec OpenAPI / Swagger UI, testée (JUnit, Jest, PHPUnit, Postman/Newman) et conteneurisée avec Docker.

## Contenu

| Dossier | Stack | Port | Documentation |
| --- | --- | --- | --- |
| `spring-api/` | Java 21, Spring Boot 3.2, Spring Security, JWT, JPA | 8080 | http://localhost:8080/swagger-ui.html |
| `express-api/` | Node.js 20, Express, JWT, MySQL | 3000 | http://localhost:3000/api-docs |
| `laravel-api/` | PHP 8.4, Laravel 13, Sanctum, Eloquent | 8000 | http://localhost:8000/api/documentation |
| `postman/` | Collections et environnements Postman des trois API | - | - |
| `docs/` | Spécifications OpenAPI exportées (JSON/YAML) | - | - |
| `database/` | Scripts d'initialisation MySQL (bases, utilisateurs, schéma et seed Express) | - | - |

Chaque API expose ses endpoints produits et catégories avec authentification par jeton Bearer. Laravel ajoute les clients et les commandes, Spring Boot les commandes.

## Architecture

```
                +-------------------+
  Client  ----> | spring-api  :8080 | --\
                +-------------------+    \
                +-------------------+     +-->  MySQL 8 (mysql:3306)
  Client  ----> | express-api :3000 | ---/     spring_db / product_db / ecommerce
                +-------------------+    /
                +-------------------+   /
  Client  ----> | laravel-nginx:8000| -/
                | laravel-api (fpm) |
                +-------------------+
```

Les trois API partagent le même conteneur MySQL, avec une base et un utilisateur dédiés par API. Elles communiquent sur le réseau Docker `backend`.

## Prérequis

- Docker et Docker Compose v2
- Pour le lancement local sans Docker : JDK 21 + Maven, Node.js 20, PHP 8.3+ + Composer, MySQL 8
- Postman ou Newman (`npm install -g newman`) pour les collections

## Lancement avec Docker

```bash
cp .env.example .env
docker compose up --build
```

Au premier démarrage, MySQL crée les trois bases et utilisateurs (`database/init.sh`), charge le schéma et les données Express, Laravel lance ses migrations et seeders, et Spring Boot crée ses tables (Hibernate `ddl-auto=update`) puis seed un administrateur et des produits de démonstration.

Vérification :

```bash
docker compose ps
curl http://localhost:8080/v3/api-docs
curl http://localhost:3000/health
curl http://localhost:8000/api/documentation
docker compose logs -f spring-api express-api laravel-api
docker compose down        # arrêt, les données MySQL sont conservées
docker compose down -v     # arrêt et suppression du volume MySQL
```

Comptes de démonstration créés par les seeders (développement local uniquement) :

| API | Identifiant | Mot de passe | Rôle |
| --- | --- | --- | --- |
| Spring | `admin` | `Admin123!` | ADMIN |
| Express | `admin@example.com` | `Admin123!` | admin |
| Laravel | `admin@example.com` | `Admin123!` | ADMIN |
| Laravel | `user@example.com` | `User123!` | USER |

## Documentation OpenAPI

| API | Swagger UI | Spécification |
| --- | --- | --- |
| Spring | http://localhost:8080/swagger-ui.html | http://localhost:8080/v3/api-docs |
| Express | http://localhost:3000/api-docs | http://localhost:3000/api-docs.json |
| Laravel | http://localhost:8000/api/documentation | http://localhost:8000/docs |

- Spring : `springdoc-openapi-starter-webmvc-ui` 2.6.0, annotations `@Tag` / `@Operation` sur les contrôleurs, schéma de sécurité `bearerAuth`.
- Express : spécification `express-api/openapi.yaml` (OpenAPI 3.0.3) chargée par yamljs, assemblée par swagger-jsdoc et servie par swagger-ui-express.
- Laravel : `darkaonline/l5-swagger`, attributs OpenAPI sur les contrôleurs et `app/OpenApi/OpenApiInfo.php`, génération par `php artisan l5-swagger:generate`.

Les spécifications exportées sont dans `docs/` : `openapi-spring.json`, `openapi-express.yaml`, `openapi-laravel.json` et `openapi-laravel.yaml`.

## Endpoints principaux

### Spring Boot (8080)

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/api/auth/register` | Public, rôle USER imposé |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/refresh` | Jeton valide |
| GET | `/api/products`, `/api/products/search`, `/api/products/{id}` | USER, MANAGER, ADMIN |
| POST | `/api/products` | MANAGER, ADMIN |
| PUT, DELETE | `/api/products/{id}` | ADMIN |
| GET, POST, PUT, DELETE | `/api/categories...` | Lecture authentifiée, écriture ADMIN |
| GET, POST, DELETE | `/api/orders...` | Authentifié, création USER, suppression ADMIN |

### Express (3000)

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

### Laravel (8000)

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authentifié |
| POST | `/api/auth/logout` | Authentifié |
| GET | `/api/products`, `/api/categories` (+ `/{id}`) | Public |
| POST | `/api/products` | Authentifié, ability `product:create` |
| POST | `/api/categories` | Authentifié |
| PUT, PATCH, DELETE | `/api/products/{id}`, `/api/categories/{id}` | ADMIN |
| GET, POST, PUT, PATCH, DELETE | `/api/customers...` | Authentifié, modification ADMIN |
| GET, POST | `/api/orders`, `/api/orders/{id}` | Authentifié, abilities `order:view` / `order:create`, propriétaire ou ADMIN |

## Postman et Newman

Collections dans `postman/` avec scripts de test (`pm.test`) qui vérifient les statuts et sauvegardent le jeton et les identifiants créés dans l'environnement :

```bash
newman run "postman/LAB11 - Spring API.postman_collection.json" -e postman/spring-local.postman_environment.json
newman run "postman/LAB11 - Express API.postman_collection.json" -e postman/express-local.postman_environment.json
newman run "postman/LAB11 - Laravel API.postman_collection.json" -e postman/laravel-local.postman_environment.json
```

## Tests unitaires et d'intégration

```bash
cd spring-api && mvn test          # JUnit + MockMvc, base H2 en mémoire
cd express-api && npm test         # Jest + Supertest, couche base simulée
cd laravel-api && php artisan test # PHPUnit, SQLite en mémoire
```

## Lancement local sans Docker

Spring Boot (MySQL local, base `spring_db`) :

```bash
cd spring-api
SPRING_DATASOURCE_PASSWORD=... JWT_SECRET=... mvn spring-boot:run
```

Express (MySQL local, base `product_db`, schéma dans `database/schema.sql`) :

```bash
cd express-api
cp .env.example .env
npm install
npm start
```

Laravel (MySQL local, base `ecommerce`) :

```bash
cd laravel-api
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan l5-swagger:generate
php artisan serve
```

## Variables d'environnement

Voir `.env.example` à la racine : mots de passe MySQL par API, secrets JWT, compte administrateur Spring, `APP_KEY` Laravel, ports publiés. Les valeurs par défaut sont réservées au développement local et doivent être changées ailleurs. Aucun secret réel n'est versionné : chaque API lit sa configuration depuis l'environnement.

## Structure

```
lab11-api-docs-docker/
  docker-compose.yml
  .env.example
  spring-api/     Dockerfile, pom.xml, src/
  express-api/    Dockerfile, openapi.yaml, index.js, src/, tests/
  laravel-api/    Dockerfile, Dockerfile.nginx, docker/, app/, routes/, tests/
  database/       init.sh, express-schema.sql, express-seed.sql
  postman/        collections + environnements
  docs/           spécifications OpenAPI exportées
```

## Dépannage

- **Port déjà utilisé** : changer `SPRING_PORT`, `EXPRESS_PORT`, `LARAVEL_PORT` ou `MYSQL_PORT` dans `.env`.
- **Laravel renvoie 500 au premier démarrage** : vérifier que `APP_KEY` est défini dans `.env`, puis `docker compose logs laravel-api`.
- **Données Express absentes** : les scripts d'initialisation MySQL ne tournent qu'au premier démarrage du volume ; repartir de zéro avec `docker compose down -v`.
- **Swagger Laravel vide** : régénérer avec `php artisan l5-swagger:generate` (ou `docker compose exec laravel-api php artisan l5-swagger:generate`).
- **401 sur les endpoints protégés** : se connecter, puis envoyer l'en-tête `Authorization: Bearer <jeton>` ; dans Swagger UI, bouton **Authorize**.
