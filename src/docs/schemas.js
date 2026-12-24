/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       description: Safe user fields returned by admin user endpoints. Auth secrets, passwords, tokens and sessions are never included.
 *       properties:
 *         id:
 *           type: string
 *           example: "665f1c2a9b3d4e5f6a7b8c9d"
 *         name:
 *           type: string
 *           example: "Ada Student"
 *         email:
 *           type: string
 *           format: email
 *           example: "ada.student@example.com"
 *         image:
 *           type: string
 *           example: ""
 *         role:
 *           type: string
 *           enum: [student, instructor, admin]
 *           nullable: true
 *           example: student
 *         status:
 *           type: string
 *           enum: [active, suspended]
 *           example: active
 *         createdAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2026-01-01T00:00:00.000Z"
 *       required: [id, name, email, image, role, status, createdAt]
 *     EnrollmentSummary:
 *       type: object
 *       description: Enrollment totals for a student. All fields are 0 for non-student users.
 *       properties:
 *         totalEnrollments:
 *           type: integer
 *           example: 4
 *         activeEnrollments:
 *           type: integer
 *           example: 2
 *         pendingEnrollments:
 *           type: integer
 *           example: 1
 *         completedEnrollments:
 *           type: integer
 *           example: 1
 *         cancelledEnrollments:
 *           type: integer
 *           example: 0
 *       required: [totalEnrollments, activeEnrollments, pendingEnrollments, completedEnrollments, cancelledEnrollments]
 *     InstructorCourseSummary:
 *       type: object
 *       description: Course totals for an instructor. All fields are 0 for non-instructor users.
 *       properties:
 *         totalCourses:
 *           type: integer
 *           example: 3
 *         publishedCourses:
 *           type: integer
 *           example: 2
 *         draftCourses:
 *           type: integer
 *           example: 1
 *         totalStudents:
 *           type: integer
 *           example: 25
 *         totalEnrollments:
 *           type: integer
 *           example: 30
 *       required: [totalCourses, publishedCourses, draftCourses, totalStudents, totalEnrollments]
 *     UserDetails:
 *       allOf:
 *         - $ref: '#/components/schemas/User'
 *         - type: object
 *           properties:
 *             enrollmentSummary:
 *               $ref: '#/components/schemas/EnrollmentSummary'
 *             courseSummary:
 *               $ref: '#/components/schemas/InstructorCourseSummary'
 *           required: [enrollmentSummary, courseSummary]
 *     StudentSummary:
 *       type: object
 *       description: Safe student fields shown in populated enrollment and review responses. Endpoints select only name plus email or image.
 *       properties:
 *         _id:
 *           type: string
 *           example: "665f1c2a9b3d4e5f6a7b8c9d"
 *         name:
 *           type: string
 *           nullable: true
 *           example: "Ada Student"
 *         email:
 *           type: string
 *           format: email
 *           nullable: true
 *           example: "ada.student@example.com"
 *         image:
 *           type: string
 *           nullable: true
 *           example: ""
 *     CourseRef:
 *       type: object
 *       description: Populated course fields. Fields vary by endpoint and only the selected fields are present.
 *       properties:
 *         _id:
 *           type: string
 *           example: "665f1c2a9b3d4e5f6a7b8c9d"
 *         title:
 *           type: string
 *           example: "Intro to Web Security"
 *         slug:
 *           type: string
 *           example: "intro-to-web-security"
 *         shortDescription:
 *           type: string
 *           example: "Learn the basics of web application security."
 *         thumbnail:
 *           type: string
 *           example: ""
 *         category:
 *           type: string
 *           example: "Security"
 *         level:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *           example: beginner
 *         price:
 *           type: number
 *           example: 0
 *         duration:
 *           type: string
 *           example: "4 hours"
 *         status:
 *           type: string
 *           enum: [draft, published]
 *           example: published
 *         instructor:
 *           type: string
 *           example: "665f1c2a9b3d4e5f6a7b8c9e"
 *         rating:
 *           type: number
 *           example: 4.5
 *     Course:
 *       type: object
 *       description: Full course document. Server-managed fields are instructor, rating and enrollmentCount.
 *       properties:
 *         _id:
 *           type: string
 *           example: "665f1c2a9b3d4e5f6a7b8c9d"
 *         title:
 *           type: string
 *           example: "Intro to Web Security"
 *         slug:
 *           type: string
 *           example: "intro-to-web-security"
 *         shortDescription:
 *           type: string
 *           example: "Learn the basics of web application security."
 *         description:
 *           type: string
 *           example: "This course covers authentication, authorization and common web risks."
 *         thumbnail:
 *           type: string
 *           example: ""
 *         category:
 *           type: string
 *           example: "Security"
 *         level:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *           example: beginner
 *         price:
 *           type: number
 *           minimum: 0
 *           maximum: 1000000
 *           example: 0
 *         duration:
 *           type: string
 *           example: "4 hours"
 *         language:
 *           type: string
 *           example: English
 *         requirements:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Basic JavaScript knowledge"]
 *         learningOutcomes:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Protect Express APIs"]
 *         instructor:
 *           type: string
 *           description: ObjectId of the instructor or admin user who owns the course. Always taken from the verified token.
 *           example: "665f1c2a9b3d4e5f6a7b8c9e"
 *         status:
 *           type: string
 *           enum: [draft, published]
 *           example: published
 *         rating:
 *           type: number
 *           minimum: 0
 *           maximum: 5
 *           description: Average review rating, calculated from reviews.
 *           example: 4.5
 *         enrollmentCount:
 *           type: integer
 *           minimum: 0
 *           description: Number of active enrollments.
 *           example: 12
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-01-01T00:00:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-01-02T00:00:00.000Z"
 *       required: [_id, title, slug, shortDescription, description, thumbnail, category, level, price, duration, language, requirements, learningOutcomes, instructor, status, rating, enrollmentCount]
 *     CourseCreateRequest:
 *       type: object
 *       description: Course data for instructors and admins. Server-managed fields such as instructor, rating and enrollmentCount are ignored when sent.
 *       required: [title, shortDescription, description, category]
 *       properties:
 *         title:
 *           type: string
 *           minLength: 3
 *           maxLength: 120
 *           example: "Intro to Web Security"
 *         slug:
 *           type: string
 *           pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$'
 *           maxLength: 140
 *           description: Optional lowercase slug. Generated from the title when omitted.
 *           example: "intro-to-web-security"
 *         shortDescription:
 *           type: string
 *           minLength: 10
 *           maxLength: 240
 *           example: "Learn the basics of web application security."
 *         description:
 *           type: string
 *           minLength: 20
 *           maxLength: 5000
 *           example: "This course covers authentication, authorization and common web risks."
 *         thumbnail:
 *           type: string
 *           format: uri
 *           maxLength: 2048
 *           description: Optional http or https URL.
 *           example: "https://example.com/course.png"
 *         category:
 *           type: string
 *           minLength: 2
 *           maxLength: 60
 *           example: "Security"
 *         level:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *           default: beginner
 *         price:
 *           type: number
 *           minimum: 0
 *           maximum: 1000000
 *           default: 0
 *           example: 0
 *         duration:
 *           type: string
 *           maxLength: 100
 *           default: ""
 *           example: "4 hours"
 *         language:
 *           type: string
 *           maxLength: 50
 *           default: English
 *         requirements:
 *           type: array
 *           maxItems: 50
 *           items:
 *             type: string
 *             maxLength: 300
 *         learningOutcomes:
 *           type: array
 *           maxItems: 50
 *           items:
 *             type: string
 *             maxLength: 300
 *         status:
 *           type: string
 *           enum: [draft, published]
 *           default: draft
 *     CourseUpdateRequest:
 *       type: object
 *       description: At least one updatable field is required. Server-managed fields instructor, rating and enrollmentCount are ignored.
 *       minProperties: 1
 *       properties:
 *         title:
 *           type: string
 *           minLength: 3
 *           maxLength: 120
 *         slug:
 *           type: string
 *           pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$'
 *           maxLength: 140
 *         shortDescription:
 *           type: string
 *           minLength: 10
 *           maxLength: 240
 *         description:
 *           type: string
 *           minLength: 20
 *           maxLength: 5000
 *         thumbnail:
 *           type: string
 *           format: uri
 *           maxLength: 2048
 *           description: Empty text or an http or https URL.
 *         category:
 *           type: string
 *           minLength: 2
 *           maxLength: 60
 *         level:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *         price:
 *           type: number
 *           minimum: 0
 *           maximum: 1000000
 *         duration:
 *           type: string
 *           maxLength: 100
 *         language:
 *           type: string
 *           maxLength: 50
 *         requirements:
 *           type: array
 *           maxItems: 50
 *           items:
 *             type: string
 *             maxLength: 300
 *         learningOutcomes:
 *           type: array
 *           maxItems: 50
 *           items:
 *             type: string
 *             maxLength: 300
 *         status:
 *           type: string
 *           enum: [draft, published]
 *     Enrollment:
 *       type: object
 *       description: One student can have only one enrollment per course. A student ID is always taken from the verified token.
 *       properties:
 *         _id:
 *           type: string
 *           example: "665f1c2a9b3d4e5f6a7b8ca0"
 *         student:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/StudentSummary'
 *         course:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/CourseRef'
 *         status:
 *           type: string
 *           enum: [pending, active, completed, cancelled]
 *           example: active
 *         enrolledAt:
 *           type: string
 *           format: date-time
 *           example: "2026-01-01T00:00:00.000Z"
 *         completedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required: [_id, student, course, status, enrolledAt, completedAt]
 *     Review:
 *       type: object
 *       description: One student can have only one review per course. A review needs an active or completed enrollment.
 *       properties:
 *         _id:
 *           type: string
 *           example: "665f1c2a9b3d4e5f6a7b8ca1"
 *         student:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/StudentSummary'
 *         course:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/CourseRef'
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           example: 5
 *         comment:
 *           type: string
 *           minLength: 5
 *           maxLength: 1000
 *           example: "Clear explanations and useful examples."
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required: [_id, student, course, rating, comment]
 *     Pagination:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           minimum: 1
 *           example: 1
 *         limit:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           example: 12
 *         total:
 *           type: integer
 *           minimum: 0
 *           example: 24
 *         totalPages:
 *           type: integer
 *           minimum: 0
 *           example: 2
 *         hasNextPage:
 *           type: boolean
 *           example: true
 *         hasPrevPage:
 *           type: boolean
 *           example: false
 *       required: [page, limit, total, totalPages, hasNextPage, hasPrevPage]
 *     ApiSuccessResponse:
 *       type: object
 *       description: Base envelope for successful endpoints that return status "ok". Each endpoint adds its own fields next to status.
 *       required: [status]
 *       properties:
 *         status:
 *           type: string
 *           enum: [ok]
 *           example: ok
 *       additionalProperties: true
 *     DashboardSuccessResponse:
 *       type: object
 *       description: Envelope used by the student, instructor and admin dashboard endpoints.
 *       required: [success, message, data]
 *       properties:
 *         success:
 *           type: boolean
 *           enum: [true]
 *           example: true
 *         message:
 *           type: string
 *           example: "Student dashboard retrieved successfully"
 *         data:
 *           type: object
 *           additionalProperties: true
 *     ApiErrorResponse:
 *       type: object
 *       description: Standard error envelope used by all error responses.
 *       required: [status, message]
 *       properties:
 *         status:
 *           type: string
 *           enum: [error]
 *           example: error
 *         message:
 *           type: string
 *           example: "Course not found."
 *     Role:
 *       type: string
 *       enum: [student, instructor, admin]
 *     AccountStatus:
 *       type: string
 *       enum: [active, suspended]
 *   parameters:
 *     ObjectIdPath:
 *       name: id
 *       in: path
 *       required: true
 *       description: MongoDB ObjectId (24 hexadecimal characters).
 *       schema:
 *         type: string
 *         pattern: '^[a-fA-F0-9]{24}$'
 *       example: "665f1c2a9b3d4e5f6a7b8c9d"
 *     CourseIdPath:
 *       name: courseId
 *       in: path
 *       required: true
 *       description: Course MongoDB ObjectId (24 hexadecimal characters).
 *       schema:
 *         type: string
 *         pattern: '^[a-fA-F0-9]{24}$'
 *       example: "665f1c2a9b3d4e5f6a7b8c9d"
 *     PageQuery:
 *       name: page
 *       in: query
 *       required: false
 *       description: Page number.
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 100000
 *         default: 1
 *     LimitQuery:
 *       name: limit
 *       in: query
 *       required: false
 *       description: Page size. Must be a whole number from 1 to 100. Defaults to 12 for courses, enrollments and reviews, and 10 for users.
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 100
 *   responses:
 *     BadRequest:
 *       description: Validation failed, invalid ID, invalid query parameter or malformed JSON body.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "Invalid course ID."
 *     Unauthorized:
 *       description: Missing, malformed, expired, invalid or unknown-account access token.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "Missing access token."
 *     Forbidden:
 *       description: The account is suspended, has no valid role, or the role is not allowed for this endpoint.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "You do not have permission to access this resource."
 *     NotFound:
 *       description: The resource was not found, is hidden (for example a draft course), or is not owned by the user.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "Resource not found."
 *     Conflict:
 *       description: The request conflicts with existing data, such as a duplicate slug, enrollment, review or a simultaneous status update.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "A record with these values already exists."
 *     PayloadTooLarge:
 *       description: The request body is larger than 100kb.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "Request body is too large."
 *     TooManyRequests:
 *       description: Rate limit exceeded. Limits are 1000 requests per 15 minutes for all API routes, 200 writes per 15 minutes, and 100 requests per 15 minutes for /api/auth routes.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "Too many requests. Please try again later."
 *     InternalServerError:
 *       description: Unexpected server error. In production the message is always "Internal server error" and no stack trace is returned.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApiErrorResponse'
 *           example:
 *             status: error
 *             message: "Internal server error"
 */
