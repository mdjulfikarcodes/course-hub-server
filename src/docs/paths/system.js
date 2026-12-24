/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Check API health
 *     description: Returns the API status, current database connection state, process uptime and a timestamp. No authentication is required.
 *     security: []
 *     responses:
 *       '200':
 *         description: API is running.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [status, message, database, uptime, timestamp]
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [ok]
 *                   example: ok
 *                 message:
 *                   type: string
 *                   example: "CourseHub API is running"
 *                 database:
 *                   type: string
 *                   enum: [connected, connecting, disconnected, disconnecting, unknown]
 *                   example: connected
 *                 uptime:
 *                   type: number
 *                   example: 123.45
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2026-01-01T00:00:00.000Z"
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /auth/me:
 *   get:
 *     tags: [Authentication]
 *     summary: Get the current authenticated user
 *     description: |
 *       Requires a valid Better Auth JWT in the `Authorization: Bearer <token>` header.
 *       The role and account status are read from the database on every request. Suspended users receive 403.
 *       Any valid role is accepted (student, instructor or admin).
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Current authenticated user.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       required: [id, name, email, role]
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: "665f1c2a9b3d4e5f6a7b8c9d"
 *                         name:
 *                           type: string
 *                           example: "Ada Student"
 *                         email:
 *                           type: string
 *                           format: email
 *                           example: "ada.student@example.com"
 *                         role:
 *                           $ref: '#/components/schemas/Role'
 *                   required: [user]
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /auth/admin-test:
 *   get:
 *     tags: [Authentication]
 *     summary: Test admin-only access
 *     description: Test route for role-based authorization. Requires a valid Better Auth JWT and the admin role.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Admin access granted.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Admin access granted."
 *                     user:
 *                       type: object
 *                       required: [id, name, email, role]
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: "665f1c2a9b3d4e5f6a7b8c9d"
 *                         name:
 *                           type: string
 *                           example: "Ada Admin"
 *                         email:
 *                           type: string
 *                           format: email
 *                           example: "ada.admin@example.com"
 *                         role:
 *                           type: string
 *                           enum: [admin]
 *                           example: admin
 *                   required: [message, user]
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
