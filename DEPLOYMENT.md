# Deployment Guide for FootwearFlow ERP

This project is containerized using Docker and orchestrated with Docker Compose.

## Prerequisites

- Docker installed on your machine.
- Docker Compose installed on your machine.

## Getting Started

1.  **Clone the repository** (if you haven't already).
2.  **Create a `.env` file** in the root directory:
    ```bash
    cp .env.example .env
    ```
    Update the values in `.env` with your actual secrets and configuration.

3.  **Build and start the containers**:
    ```bash
    docker-compose up --build -d
    ```

## Services

- **Frontend**: Accessible at `http://localhost:80` (or just `http://localhost`).
- **Backend**: Accessible at `http://localhost:5000`.
- **Database (PostgreSQL)**: Accessible at `localhost:5432`.
- **Redis**: Accessible at `localhost:6379`.

## Database Migrations

The backend container handles Prisma client generation during the build. To run migrations on the database, you can use the following command:

```bash
docker-compose exec backend npx prisma migrate deploy
```

## Stopping the Services

To stop and remove the containers:
```bash
docker-compose down
```

## Logs

To view logs for all services:
```bash
docker-compose logs -f
```

To view logs for a specific service:
```bash
docker-compose logs -f backend
```

## Production Considerations

-   **Environment Variables**: Ensure all production secrets are securely managed (e.g., using Docker Secrets or a CI/CD secret manager).
-   **HTTPS**: For production, you should use a reverse proxy (like Nginx on the host or a cloud load balancer) to handle SSL/TLS termination.
-   **Volumes**: The PostgreSQL data is persisted in a Docker volume named `postgres_data`. Ensure you have a backup strategy for this volume.
-   **Cloudinary**: Make sure your Cloudinary credentials are correct to enable image uploads.
