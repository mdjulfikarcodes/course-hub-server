/**
 * @openapi
 * /dashboard/student:
 *   get:
 *     tags: [Dashboard]
 *     summary: Student dashboard
 *     description: "Returns statistics and recent activity for the signed-in student. Required role: student. A student sees only their own data."
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Student dashboard data.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/DashboardSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         statistics:
 *                           type: object
 *                           properties:
 *                             totalEnrolledCourses:
 *                               type: integer
 *                               example: 4
 *                             activeCourses:
 *                               type: integer
 *                               example: 2
 *                             completedCourses:
 *                               type: integer
 *                               example: 1
 *                             pendingEnrollments:
 *                               type: integer
 *                               example: 1
 *                             cancelledEnrollments:
 *                               type: integer
 *                               example: 0
 *                             totalReviews:
 *                               type: integer
 *                               example: 2
 *                             averageReviewRating:
 *                               type: number
 *                               example: 4.5
 *                         enrolledCourses:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               enrollmentId:
 *                                 type: string
 *                               courseId:
 *                                 type: string
 *                               title:
 *                                 type: string
 *                               thumbnail:
 *                                 type: string
 *                               category:
 *                                 type: string
 *                               level:
 *                                 type: string
 *                               duration:
 *                                 type: string
 *                               rating:
 *                                 type: number
 *                               status:
 *                                 type: string
 *                                 enum: [pending, active, completed, cancelled]
 *                               enrolledAt:
 *                                 type: string
 *                                 format: date-time
 *                               completedAt:
 *                                 type: string
 *                                 format: date-time
 *                                 nullable: true
 *                         recentEnrollments:
 *                           type: array
 *                           description: Up to 5 most recent enrollments.
 *                           items:
 *                             type: object
 *                         recentCompletions:
 *                           type: array
 *                           description: Up to 5 most recently completed courses.
 *                           items:
 *                             type: object
 *                         recentReviews:
 *                           type: array
 *                           description: Up to 5 most recent reviews written by the student.
 *                           items:
 *                             type: object
 *                             properties:
 *                               reviewId:
 *                                 type: string
 *                               courseId:
 *                                 type: string
 *                                 nullable: true
 *                               courseTitle:
 *                                 type: string
 *                                 nullable: true
 *                               rating:
 *                                 type: number
 *                               comment:
 *                                 type: string
 *                               createdAt:
 *                                 type: string
 *                                 format: date-time
 *             example:
 *               success: true
 *               message: "Student dashboard retrieved successfully"
 *               data:
 *                 statistics:
 *                   totalEnrolledCourses: 2
 *                   activeCourses: 1
 *                   completedCourses: 1
 *                   pendingEnrollments: 0
 *                   cancelledEnrollments: 0
 *                   totalReviews: 1
 *                   averageReviewRating: 5
 *                 enrolledCourses:
 *                   - enrollmentId: "665f1c2a9b3d4e5f6a7b8ca0"
 *                     courseId: "665f1c2a9b3d4e5f6a7b8c9d"
 *                     title: "Intro to Web Security"
 *                     thumbnail: ""
 *                     category: "Security"
 *                     level: beginner
 *                     duration: "4 hours"
 *                     rating: 5
 *                     status: completed
 *                     enrolledAt: "2026-01-01T00:00:00.000Z"
 *                     completedAt: "2026-01-10T00:00:00.000Z"
 *                 recentEnrollments: []
 *                 recentCompletions: []
 *                 recentReviews:
 *                   - reviewId: "665f1c2a9b3d4e5f6a7b8ca1"
 *                     courseId: "665f1c2a9b3d4e5f6a7b8c9d"
 *                     courseTitle: "Intro to Web Security"
 *                     rating: 5
 *                     comment: "Clear explanations and useful examples."
 *                     createdAt: "2026-01-11T00:00:00.000Z"
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /dashboard/instructor:
 *   get:
 *     tags: [Dashboard]
 *     summary: Instructor dashboard
 *     description: "Returns statistics and recent activity for courses owned by the signed-in instructor. Required role: instructor. Only own courses are included."
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Instructor dashboard data.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/DashboardSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         statistics:
 *                           type: object
 *                           properties:
 *                             totalCourses:
 *                               type: integer
 *                               example: 3
 *                             publishedCourses:
 *                               type: integer
 *                               example: 2
 *                             draftCourses:
 *                               type: integer
 *                               example: 1
 *                             totalStudents:
 *                               type: integer
 *                               description: Unique students across owned courses.
 *                               example: 25
 *                             totalActiveEnrollments:
 *                               type: integer
 *                               example: 15
 *                             totalCompletedEnrollments:
 *                               type: integer
 *                               example: 10
 *                             totalPendingEnrollments:
 *                               type: integer
 *                               example: 2
 *                             totalReviews:
 *                               type: integer
 *                               example: 8
 *                             averageCourseRating:
 *                               type: number
 *                               example: 4.5
 *                         coursePerformance:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               courseId:
 *                                 type: string
 *                               title:
 *                                 type: string
 *                               thumbnail:
 *                                 type: string
 *                               category:
 *                                 type: string
 *                               status:
 *                                 type: string
 *                                 enum: [draft, published]
 *                               price:
 *                                 type: number
 *                               rating:
 *                                 type: number
 *                               enrollmentCount:
 *                                 type: integer
 *                                 description: All enrollments for the course (all statuses).
 *                               activeEnrollments:
 *                                 type: integer
 *                               completedEnrollments:
 *                                 type: integer
 *                               pendingEnrollments:
 *                                 type: integer
 *                               totalReviews:
 *                                 type: integer
 *                               createdAt:
 *                                 type: string
 *                                 format: date-time
 *                         recentEnrollments:
 *                           type: array
 *                           description: Up to 5 most recent enrollments in owned courses.
 *                           items:
 *                             type: object
 *                             properties:
 *                               enrollmentId:
 *                                 type: string
 *                               student:
 *                                 type: object
 *                                 properties:
 *                                   id:
 *                                     type: string
 *                                     nullable: true
 *                                   name:
 *                                     type: string
 *                                     nullable: true
 *                                   image:
 *                                     type: string
 *                                     nullable: true
 *                               courseId:
 *                                 type: string
 *                                 nullable: true
 *                               courseTitle:
 *                                 type: string
 *                                 nullable: true
 *                               status:
 *                                 type: string
 *                               enrolledAt:
 *                                 type: string
 *                                 format: date-time
 *                         recentReviews:
 *                           type: array
 *                           description: Up to 5 most recent reviews on owned courses.
 *                           items:
 *                             type: object
 *             example:
 *               success: true
 *               message: "Instructor dashboard retrieved successfully"
 *               data:
 *                 statistics:
 *                   totalCourses: 1
 *                   publishedCourses: 1
 *                   draftCourses: 0
 *                   totalStudents: 2
 *                   totalActiveEnrollments: 1
 *                   totalCompletedEnrollments: 1
 *                   totalPendingEnrollments: 0
 *                   totalReviews: 1
 *                   averageCourseRating: 5
 *                 coursePerformance:
 *                   - courseId: "665f1c2a9b3d4e5f6a7b8c9d"
 *                     title: "Intro to Web Security"
 *                     thumbnail: ""
 *                     category: "Security"
 *                     status: published
 *                     price: 0
 *                     rating: 5
 *                     enrollmentCount: 2
 *                     activeEnrollments: 1
 *                     completedEnrollments: 1
 *                     pendingEnrollments: 0
 *                     totalReviews: 1
 *                     createdAt: "2026-01-01T00:00:00.000Z"
 *                 recentEnrollments: []
 *                 recentReviews: []
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 *
 * /dashboard/admin:
 *   get:
 *     tags: [Dashboard]
 *     summary: Admin dashboard
 *     description: "Returns platform-wide statistics and recent activity. Required role: admin. Recent users include email because the endpoint is admin-only."
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Admin dashboard data.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/DashboardSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         statistics:
 *                           type: object
 *                           properties:
 *                             users:
 *                               type: object
 *                               properties:
 *                                 totalUsers:
 *                                   type: integer
 *                                   description: Includes users without a role.
 *                                 totalStudents:
 *                                   type: integer
 *                                 totalInstructors:
 *                                   type: integer
 *                                 totalAdmins:
 *                                   type: integer
 *                             courses:
 *                               type: object
 *                               properties:
 *                                 totalCourses:
 *                                   type: integer
 *                                 publishedCourses:
 *                                   type: integer
 *                                 draftCourses:
 *                                   type: integer
 *                             enrollments:
 *                               type: object
 *                               properties:
 *                                 totalEnrollments:
 *                                   type: integer
 *                                 activeEnrollments:
 *                                   type: integer
 *                                 pendingEnrollments:
 *                                   type: integer
 *                                 completedEnrollments:
 *                                   type: integer
 *                                 cancelledEnrollments:
 *                                   type: integer
 *                             reviews:
 *                               type: object
 *                               properties:
 *                                 totalReviews:
 *                                   type: integer
 *                                 averageRating:
 *                                   type: number
 *                         recentUsers:
 *                           type: array
 *                           description: Up to 5 newest users.
 *                           items:
 *                             $ref: '#/components/schemas/User'
 *                         recentCourses:
 *                           type: array
 *                           description: Up to 5 newest courses.
 *                           items:
 *                             type: object
 *                             properties:
 *                               courseId:
 *                                 type: string
 *                               title:
 *                                 type: string
 *                               thumbnail:
 *                                 type: string
 *                               category:
 *                                 type: string
 *                               status:
 *                                 type: string
 *                                 enum: [draft, published]
 *                               price:
 *                                 type: number
 *                               rating:
 *                                 type: number
 *                               createdAt:
 *                                 type: string
 *                                 format: date-time
 *                         recentEnrollments:
 *                           type: array
 *                           description: Up to 5 newest enrollments.
 *                           items:
 *                             type: object
 *             example:
 *               success: true
 *               message: "Admin dashboard retrieved successfully"
 *               data:
 *                 statistics:
 *                   users:
 *                     totalUsers: 10
 *                     totalStudents: 6
 *                     totalInstructors: 3
 *                     totalAdmins: 1
 *                   courses:
 *                     totalCourses: 4
 *                     publishedCourses: 3
 *                     draftCourses: 1
 *                   enrollments:
 *                     totalEnrollments: 8
 *                     activeEnrollments: 5
 *                     pendingEnrollments: 1
 *                     completedEnrollments: 2
 *                     cancelledEnrollments: 0
 *                   reviews:
 *                     totalReviews: 3
 *                     averageRating: 4.33
 *                 recentUsers: []
 *                 recentCourses: []
 *                 recentEnrollments: []
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '429':
 *         $ref: '#/components/responses/TooManyRequests'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
