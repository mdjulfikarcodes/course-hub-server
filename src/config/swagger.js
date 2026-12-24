import swaggerJsdoc from "swagger-jsdoc";
import { fileURLToPath } from "node:url";
import { env } from "./env.js";

const docFiles = [
  new URL("../docs/schemas.js", import.meta.url),
  new URL("../docs/paths/system.js", import.meta.url),
  new URL("../docs/paths/courses.js", import.meta.url),
  new URL("../docs/paths/enrollments.js", import.meta.url),
  new URL("../docs/paths/reviews.js", import.meta.url),
  new URL("../docs/paths/dashboards.js", import.meta.url),
  new URL("../docs/paths/users.js", import.meta.url),
].map((url) => fileURLToPath(url));

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "CourseHub API",
      version: "1.0.0",
      description: [
        "REST API for CourseHub. The API manages courses, enrollments, reviews, dashboards and user administration.",
        "",
        "## Authentication",
        "Protected endpoints use a Better Auth JWT in the `Authorization: Bearer <token>` header.",
        "",
        "How to get a token:",
        "1. Sign up or sign in through Better Auth on the frontend auth base URL (`CLIENT_URL`, for example `/api/auth/sign-up/email` or `/api/auth/sign-in/email`).",
        "2. Keep the Better Auth session cookie.",
        "3. Call `GET {CLIENT_URL}/api/auth/token` with that cookie to receive the JWT.",
        "4. Send the token as `Authorization: Bearer <token>` to this API.",
        "",
        "The API verifies the JWT signature through the Better Auth JWKS endpoint, plus issuer, audience and expiration.",
        "The user's role and account status are read from the database on every request, so role changes and suspension apply immediately.",
        "Suspended accounts receive 403 on protected endpoints.",
        "Roles: `student`, `instructor`, `admin`.",
        "",
        "## Errors",
        "All error responses use the form `{ \"status\": \"error\", \"message\": \"...\" }`.",
        "Common status codes: 400 validation or invalid ID, 401 missing or invalid token, 403 forbidden or suspended, 404 not found, 409 conflict, 413 body too large, 429 rate limit, 500 server error.",
      ].join("\n"),
    },
    servers: [
      {
        url: env.apiBaseUrl,
        description: "CourseHub API base URL",
      },
    ],
    tags: [
      { name: "Health", description: "Service health checks." },
      {
        name: "Authentication",
        description: "Current user identity and role access checks.",
      },
      { name: "Courses", description: "Course catalog and course management." },
      {
        name: "Enrollments",
        description: "Student enrollments and enrollment status management.",
      },
      { name: "Reviews", description: "Course reviews and ratings." },
      {
        name: "Dashboard",
        description: "Role-specific dashboard statistics and recent activity.",
      },
      {
        name: "Users",
        description: "Admin user management and account status control.",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: [
            "Better Auth JWT access token.",
            "Obtain it by signing in with Better Auth and calling `GET {CLIENT_URL}/api/auth/token` with the session cookie.",
            "Then send `Authorization: Bearer <token>`.",
            "Do not paste real tokens into shared documents.",
          ].join(" "),
        },
      },
    },
  },
  apis: docFiles,
};

export const openapiSpec = swaggerJsdoc(options);

export const swaggerUiOptions = {
  customSiteTitle: "CourseHub API Docs",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: "list",
    filter: true,
  },
};
