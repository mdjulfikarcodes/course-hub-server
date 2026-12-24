/**
 * @openapi
 * /enrollments:
 *   post:
 *     tags: [Enrollments]
 *     summary: Enroll in a published course
 *     description: |
 *       Creates an enrollment for the signed-in student. Required role: student.
 *       The student ID is always taken from the verified token.
 *       A free course (price 0) creates an active enrollment and increases Course.enrollmentCount.
 *       A paid course creates a pending enrollment and does not change Course.enrollmentCount.
 *       Only published courses can be enrolled in. One enrollment per student per course is allowed.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [courseId]
 *             properties:
 *               courseId:
 *                 type: string
 *                 pattern: '^[a-fA-F0-9]{24}$'
 *                 description: MongoDB ObjectId of a published course.
 *                 example: "665f1c2a9b3d4e5f6a7b8c9d"
 *     responses:
 *       '201':
 *         description: Enrollment created. The message explains whether access is active or payment is required.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Enrollment created and access is active."
 *                     enrollment:
 *                       $ref: '#/components/schemas/Enrollment'
 *                   required: [message, enrollment]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         description: Course not found or not published.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "Course not found or not published."
 *       '409':
 *         description: The student is already enrolled in this course.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "You are already enrolled in this course."
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *   get:
 *     tags: [Enrollments]
 *     summary: List all enrollments (admin)
 *     description: "Lists enrollments for all courses. Required role: admin. Supports course and status filters."
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - name: status
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [pending, active, completed, cancelled]
 *       - name: courseId
 *         in: query
 *         required: false
 *         description: Filter by course ObjectId.
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *     responses:
 *       '200':
 *         description: Paginated enrollment list with safe student and course fields.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     enrollments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Enrollment'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                   required: [enrollments, pagination]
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
 * /enrollments/my-enrollments:
 *   get:
 *     tags: [Enrollments]
 *     summary: List the signed-in student's enrollments
 *     description: "Returns only the enrollments of the signed-in student. Required role: student."
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - name: status
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [pending, active, completed, cancelled]
 *     responses:
 *       '200':
 *         description: Paginated list of the student's enrollments.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     enrollments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Enrollment'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                   required: [enrollments, pagination]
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
 * /enrollments/course/{courseId}:
 *   get:
 *     tags: [Enrollments]
 *     summary: List enrollments for one course
 *     description: |
 *       Required roles: instructor or admin. An instructor can view enrollments only for their own courses.
 *       Student values are populated with safe fields only (name and email).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/CourseIdPath'
 *       - $ref: '#/components/parameters/PageQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - name: status
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [pending, active, completed, cancelled]
 *     responses:
 *       '200':
 *         description: Paginated enrollment list for the course.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     course:
 *                       $ref: '#/components/schemas/Course'
 *                     enrollments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Enrollment'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                   required: [course, enrollments, pagination]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         description: The instructor does not own this course or the role is not allowed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "You can only view enrollments for your own courses."
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /enrollments/{id}:
 *   get:
 *     tags: [Enrollments]
 *     summary: Get one enrollment
 *     description: |
 *       Requires a valid Bearer token with any role.
 *       Admins can view any enrollment. Students can view only their own enrollment.
 *       Instructors cannot use this endpoint (other enrollments are hidden behind 404).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ObjectIdPath'
 *     responses:
 *       '200':
 *         description: Enrollment with safe student and course fields.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     enrollment:
 *                       $ref: '#/components/schemas/Enrollment'
 *                   required: [enrollment]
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
 *
 * /enrollments/{id}/status:
 *   patch:
 *     tags: [Enrollments]
 *     summary: Change enrollment status
 *     description: |
 *       Required roles: instructor or admin. An instructor can change enrollments only for their own courses.
 *       Allowed status transitions:
 *       - `pending` to `active` or `cancelled`
 *       - `active` to `completed` or `cancelled`
 *       - `completed` to `active`
 *       - `cancelled` to `pending`
 *       Other transitions return 400.
 *       `Course.enrollmentCount` changes only when an enrollment enters or leaves `active`.
 *       The transition is atomic; a simultaneous change returns 409.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ObjectIdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, active, completed, cancelled]
 *                 example: active
 *     responses:
 *       '200':
 *         description: Enrollment status updated.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Enrollment status updated."
 *                     enrollment:
 *                       $ref: '#/components/schemas/Enrollment'
 *                   required: [message, enrollment]
 *       '400':
 *         description: Invalid status value or transition that is not allowed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "Cannot change status from pending to completed."
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         description: The instructor does not own the course or the role is not allowed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "You can only change enrollments for your own courses."
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '409':
 *         description: The enrollment status changed in another request.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "The enrollment status changed in another request. Try again."
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
