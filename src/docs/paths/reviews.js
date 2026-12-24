/**
 * @openapi
 * /reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Create a course review
 *     description: |
 *       Creates a review for a published course. Required role: student.
 *       The student must have an active or completed enrollment in the course, and can review each course only once.
 *       The student ID is always taken from the verified token.
 *       The course average rating is recalculated from all reviews.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [courseId, rating, comment]
 *             properties:
 *               courseId:
 *                 type: string
 *                 pattern: '^[a-fA-F0-9]{24}$'
 *                 description: MongoDB ObjectId of a published course.
 *                 example: "665f1c2a9b3d4e5f6a7b8c9d"
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 1000
 *                 example: "Clear explanations and useful examples."
 *     responses:
 *       '201':
 *         description: Review created. Student is populated with safe fields (name and image).
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     review:
 *                       $ref: '#/components/schemas/Review'
 *                   required: [review]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         description: The student does not have an active or completed enrollment, or the role is not allowed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "Only students with an active or completed enrollment can review this course."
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
 *         description: The student has already reviewed this course.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "You have already reviewed this course."
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /reviews/my-reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: List the signed-in student's reviews
 *     description: "Returns only the reviews written by the signed-in student. Required role: student."
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - name: sort
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [newest, oldest, highest_rating, lowest_rating]
 *           default: newest
 *     responses:
 *       '200':
 *         description: Paginated list of the student's reviews.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                   required: [reviews, pagination]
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
 * /reviews/course/{courseId}:
 *   get:
 *     tags: [Reviews]
 *     summary: List reviews for a published course
 *     description: |
 *       Public endpoint. Reviews are returned only when the course exists and is published.
 *       Reviews of draft or deleted courses return 404. Student values are populated with safe fields (name and image).
 *     security: []
 *     parameters:
 *       - $ref: '#/components/parameters/CourseIdPath'
 *       - $ref: '#/components/parameters/PageQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - name: sort
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [newest, oldest, highest_rating, lowest_rating]
 *           default: newest
 *     responses:
 *       '200':
 *         description: Paginated course reviews.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     reviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Review'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                   required: [reviews, pagination]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '404':
 *         description: Course not found or not published.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "Course not found or not published."
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /reviews/{id}:
 *   get:
 *     tags: [Reviews]
 *     summary: Get one review
 *     description: |
 *       Public endpoint. Returns a review only when its course exists and is published.
 *       Reviews of draft or deleted courses return 404. Student is populated with safe fields (name and image).
 *     security: []
 *     parameters:
 *       - $ref: '#/components/parameters/ObjectIdPath'
 *     responses:
 *       '200':
 *         description: Review found.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     review:
 *                       $ref: '#/components/schemas/Review'
 *                   required: [review]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *   patch:
 *     tags: [Reviews]
 *     summary: Update a review
 *     description: |
 *       Required roles: student or admin. A student can update only their own review. An admin can update any review.
 *       At least one field (rating or comment) is required. The course average rating is recalculated.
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
 *             minProperties: 1
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 1000
 *     responses:
 *       '200':
 *         description: Review updated.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     review:
 *                       $ref: '#/components/schemas/Review'
 *                   required: [review]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         description: The student does not own this review or the role is not allowed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "You can only update your own reviews."
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '413':
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *   delete:
 *     tags: [Reviews]
 *     summary: Delete a review
 *     description: |
 *       Required roles: student or admin. A student can delete only their own review. An admin can delete any review.
 *       The course average rating is recalculated.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ObjectIdPath'
 *     responses:
 *       '200':
 *         description: Review deleted.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Review deleted."
 *                   required: [message]
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         description: The student does not own this review or the role is not allowed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               status: error
 *               message: "You can only delete your own reviews."
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
