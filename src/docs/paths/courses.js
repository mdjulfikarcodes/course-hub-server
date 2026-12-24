/**
 * @openapi
 * /courses:
 *   post:
 *     tags: [Courses]
 *     summary: Create a course
 *     description: |
 *       Creates a new course owned by the signed-in user.
 *       Required roles: instructor or admin. The course instructor is always taken from the verified token.
 *       Server-managed fields (instructor, rating, enrollmentCount) are ignored if sent in the body.
 *       Slug must be unique; when omitted, a unique slug is generated from the title.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CourseCreateRequest'
 *     responses:
 *       '201':
 *         description: Course created.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     course:
 *                       $ref: '#/components/schemas/Course'
 *                   required: [course]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '409':
 *         $ref: '#/components/responses/Conflict'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *   get:
 *     tags: [Courses]
 *     summary: List courses
 *     description: |
 *       Public endpoint with optional Bearer authentication.
 *       Anonymous users and students see published courses only.
 *       Instructors see published courses plus their own drafts. Admins see all courses.
 *       Only admins and instructors may filter by a non-published status; other callers receive 403.
 *       If an Authorization header is sent, it must be a valid token for a non-suspended account.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     parameters:
 *       - $ref: '#/components/parameters/PageQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - name: search
 *         in: query
 *         required: false
 *         description: Case-insensitive text search on title and description. Maximum 100 characters.
 *         schema:
 *           type: string
 *           maxLength: 100
 *       - name: category
 *         in: query
 *         required: false
 *         description: Case-insensitive exact category match. Maximum 60 characters.
 *         schema:
 *           type: string
 *           maxLength: 60
 *       - name: level
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *       - name: status
 *         in: query
 *         required: false
 *         description: Status filter. Non-published values are allowed only for admins and instructors.
 *         schema:
 *           type: string
 *           enum: [draft, published]
 *       - name: sort
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [newest, oldest, price_asc, price_desc, rating]
 *           default: newest
 *       - name: minPrice
 *         in: query
 *         required: false
 *         schema:
 *           type: number
 *           minimum: 0
 *       - name: maxPrice
 *         in: query
 *         required: false
 *         description: Must be greater than or equal to minPrice.
 *         schema:
 *           type: number
 *           minimum: 0
 *     responses:
 *       '200':
 *         description: Paginated course list.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     courses:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Course'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                   required: [courses, pagination]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /courses/{id}:
 *   get:
 *     tags: [Courses]
 *     summary: Get one course
 *     description: |
 *       Public endpoint with optional Bearer authentication.
 *       Published courses are visible to everyone. Draft courses are visible only to their owner (instructor) or an admin.
 *       Other callers receive 404 for draft courses.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     parameters:
 *       - $ref: '#/components/parameters/ObjectIdPath'
 *     responses:
 *       '200':
 *         description: Course found.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     course:
 *                       $ref: '#/components/schemas/Course'
 *                   required: [course]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *   patch:
 *     tags: [Courses]
 *     summary: Update a course
 *     description: |
 *       Updates fields of an existing course. Required roles: instructor or admin.
 *       An instructor can update only their own courses. An admin can update any course.
 *       At least one updatable field is required. Server-managed fields (instructor, rating, enrollmentCount) are ignored.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ObjectIdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CourseUpdateRequest'
 *     responses:
 *       '200':
 *         description: Course updated.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     course:
 *                       $ref: '#/components/schemas/Course'
 *                   required: [course]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '409':
 *         $ref: '#/components/responses/Conflict'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *   delete:
 *     tags: [Courses]
 *     summary: Delete a course
 *     description: |
 *       Deletes a course and its related enrollments and reviews in one transaction when the database supports transactions.
 *       Required roles: instructor or admin. An instructor can delete only their own courses. An admin can delete any course.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ObjectIdPath'
 *     responses:
 *       '200':
 *         description: Course deleted.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Course deleted."
 *                   required: [message]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
