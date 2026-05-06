/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         ok:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Validation error
 *         details:
 *           nullable: true
 *     Address:
 *       type: object
 *       properties:
 *         street: { type: string, example: Gran Via }
 *         number: { type: string, example: "12" }
 *         postal: { type: string, example: "28013" }
 *         city: { type: string, example: Madrid }
 *         province: { type: string, example: Madrid }
 *     User:
 *       type: object
 *       properties:
 *         _id: { type: string, example: 6637a1e0a79d11f24790a100 }
 *         email: { type: string, example: admin@bildy.app }
 *         name: { type: string, example: Fernando }
 *         lastName: { type: string, example: Alonso }
 *         nif: { type: string, example: 12345678A }
 *         role: { type: string, enum: [admin, guest], example: admin }
 *         status: { type: string, enum: [pending, verified], example: verified }
 *         company: { type: string, nullable: true }
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         deleted: { type: boolean, example: false }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *     Company:
 *       type: object
 *       properties:
 *         _id: { type: string, example: 6637a1e0a79d11f24790a101 }
 *         owner: { type: string, example: 6637a1e0a79d11f24790a100 }
 *         name: { type: string, example: Bildy SL }
 *         cif: { type: string, example: B12345678 }
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         logo: { type: string, example: https://api.local/uploads/logo.png }
 *         isFreelance: { type: boolean, example: false }
 *         deleted: { type: boolean, example: false }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *     Client:
 *       type: object
 *       properties:
 *         _id: { type: string, example: 6637a1e0a79d11f24790a102 }
 *         user: { type: string, example: 6637a1e0a79d11f24790a100 }
 *         company: { type: string, example: 6637a1e0a79d11f24790a101 }
 *         name: { type: string, example: ACME Construcciones }
 *         cif: { type: string, example: B12345678 }
 *         email: { type: string, example: info@acme.com }
 *         phone: { type: string, example: "+34900111222" }
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         deleted: { type: boolean, example: false }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *     Project:
 *       type: object
 *       properties:
 *         _id: { type: string, example: 6637a1e0a79d11f24790a103 }
 *         user: { type: string, example: 6637a1e0a79d11f24790a100 }
 *         company: { type: string, example: 6637a1e0a79d11f24790a101 }
 *         client: { type: string, example: 6637a1e0a79d11f24790a102 }
 *         name: { type: string, example: Office Renovation }
 *         projectCode: { type: string, example: OFI-2026-001 }
 *         address:
 *           $ref: '#/components/schemas/Address'
 *         email: { type: string, example: pm@acme.com }
 *         notes: { type: string, example: Work in two phases }
 *         active: { type: boolean, example: true }
 *         deleted: { type: boolean, example: false }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *     DeliveryNoteWorker:
 *       type: object
 *       properties:
 *         name: { type: string, example: Worker 1 }
 *         hours: { type: number, example: 6.5 }
 *     DeliveryNote:
 *       type: object
 *       properties:
 *         _id: { type: string, example: 6637a1e0a79d11f24790a104 }
 *         user: { type: string, example: 6637a1e0a79d11f24790a100 }
 *         company: { type: string, example: 6637a1e0a79d11f24790a101 }
 *         client: { type: string, example: 6637a1e0a79d11f24790a102 }
 *         project: { type: string, example: 6637a1e0a79d11f24790a103 }
 *         format: { type: string, enum: [material, hours], example: hours }
 *         description: { type: string, example: Cable installation }
 *         workDate: { type: string, format: date-time }
 *         material: { type: string, example: Copper cable }
 *         quantity: { type: number, example: 20 }
 *         unit: { type: string, example: m }
 *         hours: { type: number, example: 8 }
 *         workers:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DeliveryNoteWorker'
 *         signed: { type: boolean, example: false }
 *         signedAt: { type: string, format: date-time, nullable: true }
 *         signatureData: { type: string, example: data:image/png;base64,iVBORw0... }
 *         pdfPath: { type: string, example: /tmp/deliverynote-1.pdf }
 *         deleted: { type: boolean, example: false }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 * tags:
 *   - name: User
 *   - name: Client
 *   - name: Project
 *   - name: DeliveryNote
 *   - name: Test
 */

/**
 * @openapi
 * /api/user/register:
 *   post:
 *     tags: [User]
 *     summary: Register user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: user@bildy.app }
 *               password: { type: string, example: Secret123 }
 *     responses:
 *       201:
 *         description: Created
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Email already registered
 *   put:
 *     tags: [User]
 *     summary: Update personal data
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, lastName, nif]
 *             properties:
 *               name: { type: string, example: Fernando }
 *               lastName: { type: string, example: Alonso }
 *               nif: { type: string, example: 12345678A }
 *               address: { $ref: '#/components/schemas/Address' }
 *     responses:
 *       200: { description: Updated }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 * /api/user/validation:
 *   put:
 *     tags: [User]
 *     summary: Validate user email
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code: { type: string, example: "123456" }
 *     responses:
 *       200: { description: User verified }
 *       400: { description: Invalid code }
 *       401: { description: Unauthorized }
 *       429: { description: Too many attempts }
 * /api/user/login:
 *   post:
 *     tags: [User]
 *     summary: Login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: user@bildy.app }
 *               password: { type: string, example: Secret123 }
 *     responses:
 *       200: { description: Authenticated }
 *       401: { description: Invalid credentials }
 * /api/user/company:
 *   patch:
 *     tags: [User]
 *     summary: Create or assign company
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             isFreelance: false
 *             name: Bildy SL
 *             cif: B12345678
 *             address:
 *               street: Gran Via
 *               number: "1"
 *               postal: "28013"
 *               city: Madrid
 *               province: Madrid
 *     responses:
 *       200: { description: Company assigned }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 * /api/user/logo:
 *   patch:
 *     tags: [User]
 *     summary: Upload company logo
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200: { description: Logo uploaded }
 *       400: { description: Invalid image payload }
 *       401: { description: Unauthorized }
 *       404: { description: Company not found }
 * /api/user:
 *   get:
 *     tags: [User]
 *     summary: Get authenticated user
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: User profile
 *         content:
 *           application/json:
 *             example:
 *               ok: true
 *               data:
 *                 _id: 6637a1e0a79d11f24790a100
 *                 email: admin@bildy.app
 *                 company:
 *                   _id: 6637a1e0a79d11f24790a101
 *                   name: Bildy SL
 *   delete:
 *     tags: [User]
 *     summary: Delete user (soft or hard)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: soft
 *         schema: { type: boolean }
 *         example: true
 *     responses:
 *       200: { description: User deleted }
 *       401: { description: Unauthorized }
 * /api/user/refresh:
 *   post:
 *     tags: [User]
 *     summary: Refresh access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string, example: eyJhbGciOiJIUzI1Ni... }
 *     responses:
 *       200: { description: New access token }
 *       401: { description: Invalid refresh token }
 * /api/user/logout:
 *   post:
 *     tags: [User]
 *     summary: Logout user
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Logout successful }
 *       401: { description: Unauthorized }
 * /api/user/password:
 *   put:
 *     tags: [User]
 *     summary: Change password
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string, example: Secret123 }
 *               newPassword: { type: string, example: NewSecret123 }
 *     responses:
 *       200: { description: Password changed }
 *       401: { description: Unauthorized/current password invalid }
 * /api/user/invite:
 *   post:
 *     tags: [User]
 *     summary: Invite guest user to company (admin only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: guest@bildy.app
 *             password: Secret123
 *             name: Ana
 *             lastName: Lopez
 *             nif: 12345678Z
 *     responses:
 *       201: { description: User invited }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       409: { description: Email already registered }
 * /api/user/test-email:
 *   post:
 *     tags: [User]
 *     summary: Send test email (admin only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Test email sent
 *         content:
 *           application/json:
 *             example:
 *               ok: true
 *               message: Test email sent successfully
 *               data:
 *                 to: destination_email@gmail.com
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Email provider error }
 * /api/client:
 *   post:
 *     tags: [Client]
 *     summary: Create a client
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             name: ACME Construcciones
 *             cif: B12345678
 *             email: info@acme.com
 *             phone: +34900111222
 *             address:
 *               street: Serrano
 *               number: "30"
 *               postal: "28001"
 *               city: Madrid
 *               province: Madrid
 *     responses:
 *       201: { description: Client created }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 *       409: { description: Duplicate CIF in company }
 *   get:
 *     tags: [Client]
 *     summary: List clients
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 10 }
 *       - in: query
 *         name: name
 *         schema: { type: string, example: ACME }
 *       - in: query
 *         name: sort
 *         schema: { type: string, example: -createdAt }
 *     responses:
 *       200: { description: Paginated clients list }
 *       401: { description: Unauthorized }
 * /api/client/archived:
 *   get:
 *     tags: [Client]
 *     summary: List archived clients
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Archived clients list }
 *       401: { description: Unauthorized }
 * /api/client/{id}:
 *   get:
 *     tags: [Client]
 *     summary: Get client by id
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Client found }
 *       401: { description: Unauthorized }
 *       404: { description: Client not found }
 *   put:
 *     tags: [Client]
 *     summary: Update client
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example: { phone: "+34900888777" }
 *     responses:
 *       200: { description: Client updated }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 *       404: { description: Client not found }
 *       409: { description: Duplicate CIF }
 *   delete:
 *     tags: [Client]
 *     summary: Delete client (soft/hard)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: soft
 *         schema: { type: boolean }
 *         example: true
 *     responses:
 *       200: { description: Client deleted/archived }
 *       401: { description: Unauthorized }
 *       404: { description: Client not found }
 * /api/client/{id}/restore:
 *   patch:
 *     tags: [Client]
 *     summary: Restore archived client
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Client restored }
 *       401: { description: Unauthorized }
 *       404: { description: Archived client not found }
 * /api/project:
 *   post:
 *     tags: [Project]
 *     summary: Create a project
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             client: 6637a1e0a79d11f24790a102
 *             name: Office Renovation
 *             projectCode: OFI-2026-001
 *             address:
 *               street: Alcala
 *               number: "45"
 *               postal: "28014"
 *               city: Madrid
 *               province: Madrid
 *             email: pm@acme.com
 *             notes: Phase 1 this month
 *             active: true
 *     responses:
 *       201: { description: Project created }
 *       400: { description: Validation/client error }
 *       401: { description: Unauthorized }
 *       409: { description: Duplicate projectCode in company }
 *   get:
 *     tags: [Project]
 *     summary: List projects
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 10 }
 *       - in: query
 *         name: client
 *         schema: { type: string }
 *       - in: query
 *         name: name
 *         schema: { type: string, example: Renovation }
 *       - in: query
 *         name: active
 *         schema: { type: boolean, example: true }
 *       - in: query
 *         name: sort
 *         schema: { type: string, example: -createdAt }
 *     responses:
 *       200: { description: Paginated projects list }
 *       401: { description: Unauthorized }
 * /api/project/archived:
 *   get:
 *     tags: [Project]
 *     summary: List archived projects
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Archived projects list }
 *       401: { description: Unauthorized }
 * /api/project/{id}:
 *   get:
 *     tags: [Project]
 *     summary: Get project by id
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Project found }
 *       401: { description: Unauthorized }
 *       404: { description: Project not found }
 *   put:
 *     tags: [Project]
 *     summary: Update project
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example: { active: false, notes: Stopped by client }
 *     responses:
 *       200: { description: Project updated }
 *       400: { description: Validation/client error }
 *       401: { description: Unauthorized }
 *       404: { description: Project not found }
 *       409: { description: Duplicate projectCode }
 *   delete:
 *     tags: [Project]
 *     summary: Delete project (soft/hard)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: soft
 *         schema: { type: boolean }
 *         example: true
 *     responses:
 *       200: { description: Project deleted/archived }
 *       401: { description: Unauthorized }
 *       404: { description: Project not found }
 * /api/project/{id}/restore:
 *   patch:
 *     tags: [Project]
 *     summary: Restore archived project
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Project restored }
 *       401: { description: Unauthorized }
 *       404: { description: Archived project not found }
 * /api/deliverynote:
 *   post:
 *     tags: [DeliveryNote]
 *     summary: Create a delivery note
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           examples:
 *             hours:
 *               value:
 *                 project: 6637a1e0a79d11f24790a103
 *                 format: hours
 *                 description: Electrical work
 *                 workDate: "2026-05-06T09:00:00.000Z"
 *                 hours: 8
 *                 workers:
 *                   - { name: Worker 1, hours: 4 }
 *                   - { name: Worker 2, hours: 4 }
 *             material:
 *               value:
 *                 project: 6637a1e0a79d11f24790a103
 *                 format: material
 *                 description: Delivered material
 *                 workDate: "2026-05-06T09:00:00.000Z"
 *                 material: Copper cable
 *                 quantity: 20
 *                 unit: m
 *     responses:
 *       201: { description: Delivery note created }
 *       400: { description: Validation/project error }
 *       401: { description: Unauthorized }
 *   get:
 *     tags: [DeliveryNote]
 *     summary: List delivery notes
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 10 }
 *       - in: query
 *         name: project
 *         schema: { type: string }
 *       - in: query
 *         name: client
 *         schema: { type: string }
 *       - in: query
 *         name: format
 *         schema: { type: string, enum: [material, hours] }
 *       - in: query
 *         name: signed
 *         schema: { type: boolean }
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: sort
 *         schema: { type: string, example: -workDate }
 *     responses:
 *       200: { description: Paginated delivery notes list }
 *       401: { description: Unauthorized }
 * /api/deliverynote/{id}:
 *   get:
 *     tags: [DeliveryNote]
 *     summary: Get delivery note by id
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Delivery note found }
 *       401: { description: Unauthorized }
 *       404: { description: Delivery note not found }
 *   delete:
 *     tags: [DeliveryNote]
 *     summary: Delete delivery note (only if not signed)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Delivery note deleted }
 *       400: { description: Signed notes cannot be deleted }
 *       401: { description: Unauthorized }
 *       404: { description: Delivery note not found }
 * /api/deliverynote/pdf/{id}:
 *   get:
 *     tags: [DeliveryNote]
 *     summary: Download delivery note PDF
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: PDF stream
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       401: { description: Unauthorized }
 *       404: { description: Delivery note not found }
 *       500: { description: PDF generation error }
 * /api/deliverynote/{id}/sign:
 *   patch:
 *     tags: [DeliveryNote]
 *     summary: Sign a delivery note
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [signatureData]
 *             properties:
 *               signatureData:
 *                 type: string
 *                 example: data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...
 *     responses:
 *       200: { description: Delivery note signed }
 *       400: { description: Already signed or invalid payload }
 *       401: { description: Unauthorized }
 *       404: { description: Delivery note not found }
 * /trigger_error:
 *   get:
 *     tags: [Test]
 *     summary: Trigger a 500 error (Slack logging test)
 *     responses:
 *       500:
 *         description: Forced internal server error
 *         content:
 *           application/json:
 *             example:
 *               ok: false
 *               message: Slack was triggered
 */

export const swaggerAnnotationsLoaded = true;
