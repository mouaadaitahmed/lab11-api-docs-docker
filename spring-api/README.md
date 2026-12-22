# Spring API - Documentation OpenAPI, tests et Docker

API REST Spring Boot (produits, catégories, commandes) sécurisée par Spring Security et JWT, documentée avec springdoc-openapi et conteneurisée. Fait partie du monorepo du Lab 11, voir le README à la racine.

## Contenu

- Java 21, Spring Boot 3.2, Spring Data JPA, MySQL
- Authentification JWT, rôles USER / MANAGER / ADMIN, inscription avec rôle USER imposé
- Documentation OpenAPI : annotations `@Tag` et `@Operation`, schéma `bearerAuth`
- Administrateur et données de démonstration seedés au démarrage si la base est vide
- Tests JUnit + MockMvc sur base H2 en mémoire

## Lancer

Avec Docker, depuis la racine du monorepo : `docker compose up --build spring-api mysql`

En local (MySQL requis, base `spring_db`) :

```bash
SPRING_DATASOURCE_USERNAME=root \
SPRING_DATASOURCE_PASSWORD=... \
JWT_SECRET=un-secret-long-et-aleatoire \
mvn spring-boot:run
```

## Documentation

- Swagger UI : http://localhost:8080/swagger-ui.html
- Spécification : http://localhost:8080/v3/api-docs

## Endpoints

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/api/auth/register` | Public, rôle USER imposé |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/refresh` | Jeton valide |
| GET | `/api/products`, `/api/products/search`, `/api/products/{id}` | USER, MANAGER, ADMIN |
| POST | `/api/products` | MANAGER, ADMIN |
| PUT, DELETE | `/api/products/{id}` | ADMIN |
| GET | `/api/categories`, `/api/categories/{id}`, `/api/categories/{id}/products` | Authentifié |
| POST, PUT, DELETE | `/api/categories...` | ADMIN |
| GET, POST, DELETE | `/api/orders...` | Authentifié |

Compte de démonstration : `admin` / `Admin123!` (variables `APP_ADMIN_USERNAME`, `APP_ADMIN_PASSWORD`).

## Tests

```bash
mvn test
```

## Configuration

Variables lues dans `application.properties` : `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `SPRING_JPA_DDL_AUTO` (`update` par défaut, passer à `validate` quand le schéma est figé), `JWT_SECRET`, `JWT_EXPIRATION_MS`, `APP_SEED_ENABLED`.
