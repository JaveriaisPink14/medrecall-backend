import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "MedRecall API Documentation",
      version: "1.0.0",
      description: `
        MedRecall - Chronic Illness Symptom & Medication Intelligence API
        
        ## Features:
        - User Authentication (JWT)
        - Medication Management
        - Symptom Tracking
        - Dose Tracking
        - Lab Results
        - Doctor Share Links
        - Drug Interactions
        - Visit Summaries
      `,
      contact: {
        name: "MedRecall Support",
        email: "support@medrecall.com",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: "http://localhost:5000/api",
        description: "Development Server",
      },
      {
        url: "https://api.medrecall.com/api",
        description: "Production Server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT token",
        },
      },
      schemas: {
        // ============================
        // USER SCHEMAS
        // ============================
        User: {
          type: "object",
          properties: {
            _id: { type: "string", example: "6a48c1cbd576926811d82130" },
            firstName: { type: "string", example: "Bushra" },
            lastName: { type: "string", example: "Shabbir" },
            email: { type: "string", example: "bushra@example.com" },
            role: { type: "string", enum: ["patient", "caregiver", "doctor"] },
            phone: { type: "string", example: "+92-300-1234567" },
            isActive: { type: "boolean", example: true },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["firstName", "lastName", "email", "password", "role"],
          properties: {
            firstName: { type: "string", example: "Bushra" },
            lastName: { type: "string", example: "Shabbir" },
            email: { type: "string", example: "bushra@example.com" },
            password: { type: "string", format: "password", example: "SecurePass123!" },
            role: { type: "string", enum: ["patient", "caregiver", "doctor"], example: "patient" },
            phone: { type: "string", example: "+92-300-1234567" },
            dateOfBirth: { type: "string", format: "date", example: "1990-01-01" },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", example: "bushra@example.com" },
            password: { type: "string", format: "password", example: "SecurePass123!" },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Login successful!" },
            token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
            user: { $ref: "#/components/schemas/User" },
          },
        },

        // ============================
        // SYMPTOM SCHEMAS
        // ============================
        Symptom: {
          type: "object",
          properties: {
            _id: { type: "string" },
            symptomName: { type: "string", example: "Headache" },
            severity: { type: "string", enum: ["low", "medium", "high", "critical"] },
            intensity: { type: "number", example: 7, minimum: 0, maximum: 10 },
            freeTextNotes: { type: "string", example: "Throbbing pain on right side" },
            tags: { type: "array", items: { type: "string" }, example: ["migraine", "stress"] },
            loggedAt: { type: "string", format: "date-time" },
          },
        },
        CreateSymptomRequest: {
          type: "object",
          required: ["symptomName"],
          properties: {
            symptomName: { type: "string", example: "Headache" },
            severity: { type: "string", enum: ["low", "medium", "high", "critical"], example: "high" },
            intensity: { type: "number", example: 7, minimum: 0, maximum: 10 },
            freeTextNotes: { type: "string", example: "Throbbing pain on right side" },
            tags: { type: "array", items: { type: "string" }, example: ["migraine", "stress"] },
            bodyLocation: { type: "string", example: "head" },
            duration: { type: "number", example: 180 },
            lifestyleFactors: {
              type: "object",
              properties: {
                sleepHours: { type: "number", example: 6 },
                stressLevel: { type: "number", example: 8 },
                dietNotes: { type: "string", example: "Ate spicy biryani" },
              },
            },
          },
        },

        // ============================
        // MEDICATION SCHEMAS
        // ============================
        Medication: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string", example: "Metformin ER" },
            genericName: { type: "string", example: "Metformin Hydrochloride" },
            type: { type: "string", enum: ["prescription", "over-the-counter", "supplement", "vitamin"] },
            category: { type: "string", example: "diabetic" },
            dosage: {
              type: "object",
              properties: {
                amount: { type: "number", example: 500 },
                unit: { type: "string", example: "mg" },
                instructions: { type: "string", example: "Take with evening meal" },
              },
            },
            schedule: {
              type: "object",
              properties: {
                times: { type: "array", items: { type: "string" }, example: ["20:00"] },
                frequency: { type: "string", example: "once-daily" },
                startDate: { type: "string", format: "date" },
                endDate: { type: "string", format: "date" },
              },
            },
            active: { type: "boolean", example: true },
          },
        },

        // ============================
        // LAB RESULT SCHEMAS
        // ============================
        LabResult: {
          type: "object",
          properties: {
            _id: { type: "string" },
            testName: { type: "string", example: "Fasting Blood Sugar" },
            value: { type: "number", example: 120 },
            unit: { type: "string", example: "mg/dL" },
            referenceRange: {
              type: "object",
              properties: {
                min: { type: "number", example: 70 },
                max: { type: "number", example: 100 },
              },
            },
            status: { type: "string", enum: ["normal", "high", "low", "critical"] },
            testDate: { type: "string", format: "date" },
          },
        },

        // ============================
        // ERROR SCHEMA
        // ============================
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            error: {
              type: "object",
              properties: {
                code: { type: "string", example: "VALIDATION_ERROR" },
                message: { type: "string", example: "Invalid input" },
                details: { type: "array", items: { type: "object" } },
                timestamp: { type: "string", format: "date-time" },
                path: { type: "string", example: "/api/symptoms" },
              },
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: "Auth", description: "Authentication endpoints" },
      { name: "Symptoms", description: "Symptom logging endpoints" },
      { name: "Medications", description: "Medication management endpoints" },
      { name: "Doses", description: "Dose tracking endpoints" },
      { name: "Lab Results", description: "Lab result management endpoints" },
      { name: "Summary", description: "Visit summary endpoints" },
      { name: "Doctor Share", description: "Doctor share link endpoints" },
      { name: "Drug Interactions", description: "Drug interaction checking endpoints" },
    ],
  },
  apis: ["./src/backend/routes/*.js"], // Path to the API docs
};

export const swaggerSpec = swaggerJsdoc(options);