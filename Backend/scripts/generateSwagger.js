const swaggerJsdoc = require("swagger-jsdoc");
const fs = require("fs");
const path = require("path");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Healthcare Platform API",
            version: "1.0.0"
        },
        servers: [
            {
                url: "http://localhost:3000"
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },
    apis: [
        path.join(__dirname, "../controllers/*.ts").replace(/\\/g, "/")
    ]
};

const swaggerSpec = swaggerJsdoc(options);

fs.writeFileSync(
    path.join(__dirname, "../swagger.json"),
    JSON.stringify(swaggerSpec, null, 2)
);