## The backend of Healthcare_Platform_PW contains the server-side functionality of the application: it exposes the REST API consumed by the user interface, implements the application logic, validates and processes requests, and manages communication with the database.

## Main Features:

- Modular layered and maintanable architecture organized around HTTP routes and application data.

- **REST API:** The backend exposes REST endpoints for authentication, user, doctor and patient management, appointment scheduling, invoicing and payments, and reporting. Routes map HTTP requests to controllers, where the main application operations are handled.

- **Prisma ORM and Prisma client**: prisma ORM is an ORM(Object Relational Mapping) used to define data schema, interact with the postegreSQL database and to create migrations. It uses the PostgreSQL adapter to connect to the database through the **DATABASE_URL** environment variable. The Prisma configuration in prisma.config.ts specifies the schema file and database URL, while prisma/schema.prisma defines the models, fields, enums, constraints, and relationships.


- **Authentication:** Role-based authorization restricts protected routes to permitted roles.Users authenticate through **POST /api/auth/login** by providing their email and password. The backend retrieves the user from PostgreSQL through Prisma and checks the submitted password against its bcrypt hash. If the credentials are valid, the server issues a JWT signed with JWT_SECRET. The token contains the user's ID and role and it expires after one hour. For protected endpoints, clients must send the token in the Authorization header using the Bearer <token> format. The authenticateToken middleware verifies the token's signature and expiration, then attaches the decoded user information to the request. The authorizeRole  middleware checks whether that user's role is allowed to access the endpoint. Requests without a valid token receive 401 Unauthorized; authenticated users without the required role receive 403 Forbidden. The login endpoint is also rate-limited to three attempts per IP address every ten minutes.

**Authorization:** Role-based authorization restricts protected routes to permitted roles.

**Testing:** most of the unit test are based on **Vitest**, the mainly purpose of the tests is to call middleware and controller functions and mock Prisma. Vitest allow to mock the database, so the tests does not require a live database.

## Technologies
- **PostgreSQL**:  Relational database used to persist users, doctors, patients, appointments, invoices, payments, and clinical records.

- **Prisma ORM, Prisma Client**: Define the database schema, provide type-safe database queries, and manage schema migrations.

- **Prisma PostgreSQL adapter:** Connect Prisma Client to PostgreSQL through the PostgreSQL driver.

- **Node.js**: runtime enviroment.

- **Typescript:**  strongly typed programming language  JavaScript based, it helps to detect errors during development.

- **Express:** HTTP request/HTTP response handling, API routes, middleware.

- **JSON Web Token**: Creates and verifies tokens, it is used to authenticate requests.

- **ts-node-dev:** Runs the TypeScript backend during development and restarts it when source files change.

- **bcrypt:** hashing-decoding password's users.

- **express-rate-limit**: Limits repeated login requests to reduce brute-force attacks.

- **dotenv:** Loads environment variables.

- **Vitest:** Runs the backend test suite and provides assertions and databases mocking.

- **Supertest:** Sends HTTP requests to the Express test application, including tests for the login rate limiter.


## Local Usage:
### Prerequisites
- **Node.js and npm**: install Node.js from the [official website](https://nodejs.org/) or use your operating system's package manager. npm is included with Node.js.

- **PostgreSQL**: install and start PostgreSQL. The application database must be created manually before applying the migrations.

- **Project files**: clone or download this repository.

### Configuration
- **Download project dependecies by following these steps:**

    - open your command line and go to the **/Backend** folder

    - Run the command:

          npm ci

-  **Open your PostgreSQL DBMS,** you can use command line or pgAdmin, create the database for example **healthcare_db**
   

-  **Set your database credentials in .env file:**

    - go to **Backend/.env.example**

    - set your data: host, port, database name, login credentials, URL....

    - By default, the server listens on port 3000. Set PORT in .env to use a different port

    - rename .env.example to **.env**

    - Run the following commands from /Backend folder in your CMD to generate Prisma client and to apply the migrations to your postgreSQL database:

           npx prisma generate

           npx prisma migrate deploy

    - **IMPORTANT:** don't share your .env file

- **Start the Backend in development mode:**

      npm run dev

- **Create your own migrations:**

      npx prisma migrate dev --name description

## Docker Usage:
### Prerequisites:
- **Docker Desktop**: on Windows or macOS, or **Docker Engine** with the Docker Compose plugin on Linux.

- **Docker compose**: it is included in docker desktop

- **Local copy of this repository**

### Enviroment Configuration:
Create a new postgreSQL database and user in the container and connect it to the Backend
1. Open command line and go to the root folder
2. Create **.env.docker** file
3. Create the following variables into .env.docker:
    

       POSTGRES_DB=healthcare_db
       POSTGRES_USER=healthcare_user
       POSTGRES_PASSWORD=replace_with_a_local_password
       JWT_SECRET=replace_with_a_long_random_secret

     **IMPORTANT:** you can use whatever credential value you want in .env.docker, but don't use your real database's credential.

4. Start the backend and database:
     
     - Open command line, go to the root folder and run:
             docker compose --env-file .env.docker up --build -d

5. Check that both backend container and database container are running:
     
           docker compose --env-file .env.docker ps

6. If the service is not running view logs:

          docker compose --env-file .env.docker logs -f backend 
7. Stop backend and database:

          docker compose --env-file .env.docker down

## Architecture:
-  **Modular monolithic layered backend**, exposed via rest API.

-  Separation of routing, controllers, middleware, and data access

-  The main application business logic defined in **Backend/controller**

- **Backend/config/prismaClient:** prisma client configuration for postgre database connection

-  **Authentication and authorization** are handled in the **backend/middleware**

-  **Routes** protected by the middleware **Backend/middleware/authorize.ts**

-  **prisma.config.ts** defines the configuration for the Prisma Client, while **prisma/schema.prisma** describes:
 
     - Data Model

     - Data Model Relationships

     - Referential integrity constraints

     - Enums

-  **Backend/utils**: utility functions for JWT generation and verification, password hashing and decoding, data transformations, time and date...
 

## Structure:

Backend
│  ├─ .env
│  ├─ .env.example
│  ├─ App.ts
│  ├─ config
│  │  └─ prismaClient.ts
│  ├─ controllers
│  │  ├─ appointmentController.ts
│  │  ├─ authController.ts
│  │  ├─ detailsController.ts
│  │  ├─ doctorController.ts
│  │  ├─ invoicesPaymentController.ts
│  │  ├─ patientController.ts
│  │  ├─ reportsControllers.ts
│  │  └─ userController.ts
│  ├─ dist
│  │  ├─ App.js
│  │  ├─ App.js.map
│  │  ├─ config
│  │  │  ├─ prismaClient.js
│  │  │  └─ prismaClient.js.map
│  │  ├─ controllers**
│  │  │  ├─ appointmentController.js
│  │  │  ├─ appointmentController.js.map
│  │  │  ├─ authController.js
│  │  │  ├─ authController.js.map
│  │  │  ├─ detailsController.js
│  │  │  ├─ detailsController.js.map
│  │  │  ├─ doctorController.js
│  │  │  ├─ doctorController.js.map
│  │  │  ├─ invoicesPaymentController.js
│  │  │  ├─ invoicesPaymentController.js.map
│  │  │  ├─ patientController.js
│  │  │  ├─ patientController.js.map
│  │  │  ├─ reportsControllers.js
│  │  │  ├─ reportsControllers.js.map
│  │  │  ├─ userController.js
│  │  │  └─ userController.js.map
│  │  ├─ middleware
│  │  │  ├─ auth.js
│  │  │  ├─ auth.js.map
│  │  │  ├─ authorize.js
│  │  │  └─ authorize.js.map
│  │  ├─ prisma.config.js
│  │  ├─ prisma.config.js.map
│  │  ├─ routes
│  │  │  ├─ appointmentRoutes.js
│  │  │  ├─ appointmentRoutes.js.map
│  │  │  ├─ authRoutes.js
│  │  │  ├─ authRoutes.js.map
│  │  │  ├─ detailsRouter.js
│  │  │  ├─ detailsRouter.js.map
│  │  │  ├─ doctorRoutes.js
│  │  │  ├─ doctorRoutes.js.map
│  │  │  ├─ invoices_payments_router.js
│  │  │  ├─ invoices_payments_router.js.map
│  │  │  ├─ patientRoutes.js
│  │  │  ├─ patientRoutes.js.map
│  │  │  ├─ reportsRoutes.js
│  │  │  ├─ reportsRoutes.js.map
│  │  │  ├─ userRoutes.js
│  │  │  └─ userRoutes.js.map
│  │  ├─ utils
│  │  │  ├─ bcryptUtils.js
│  │  │  ├─ bcryptUtils.js.map
│  │  │  ├─ encryptPassword.js
│  │  │  ├─ encryptPassword.js.map
│  │  │  ├─ generateToken.js
│  │  │  ├─ generateToken.js.map
│  │  │  ├─ prismaMappers.js
│  │  │  ├─ prismaMappers.js.map
│  │  │  ├─ userSpecialization.js
│  │  │  └─ userSpecialization.js.map
│  │  ├─ vitest.config.js
│  │  ├─ vitest.config.js.map
│  │  └─ _tests_
│  │     ├─ appointmentTest.js
│  │     ├─ appointmentTest.js.map
│  │     ├─ billingTests.js
│  │     ├─ billingTests.js.map
│  │     ├─ connTest.js
│  │     ├─ connTest.js.map
│  │     ├─ doctorTest.js
│  │     ├─ doctorTest.js.map
│  │     ├─ logTest.js
│  │     ├─ logTest.js.map
│  │     ├─ patientTest.js
│  │     ├─ patientTest.js.map
│  │     ├─ reportsController.js
│  │     ├─ reportsController.js.map
│  │     ├─ reportsControllerTest.js
│  │     ├─ reportsControllerTest.js.map
│  │     ├─ testSetup.js
│  │     ├─ testSetup.js.map
│  │     ├─ testUtils.js
│  │     ├─ testUtils.js.map
│  │     ├─ userController.js
│  │     ├─ userController.js.map
│  │     ├─ userControllerTest.js
│  │     └─ userControllerTest.js.map
│  ├─ middleware
│  │  ├─ auth.ts
│  │  └─ authorize.ts
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ prisma
│  │  ├─ migrations
│  │  │  ├─ 20260517113545_init
│  │  │  │  └─ migration.sql
│  │  │  ├─ 20260724102936_add_contact_fields
│  │  │  │  └─ migration.sql
│  │  │  ├─ 20260811070207_add_user_specialization
│  │  │  │  └─ migration.sql
│  │  │  ├─ 20260830092118_add_invoice_fields
│  │  │  │  └─ migration.sql
│  │  │  ├─ 20260909212751_add_appointment_payment_method
│  │  │  │  └─ migration.sql
│  │  │  └─ migration_lock.toml
│  │  ├─ schema.prisma
│  │  └─ seedUsersDoctors.js
│  ├─ prisma.config.ts
│  ├─ README.md
│  ├─ routes
│  │  ├─ appointmentRoutes.ts
│  │  ├─ auth.js
│  │  ├─ authRoutes.ts
│  │  ├─ detailsRouter.ts
│  │  ├─ doctorRoutes.ts
│  │  ├─ invoices_payments_router.ts
│  │  ├─ patientRoutes.ts
│  │  ├─ reportsRoutes.ts
│  │  └─ userRoutes.ts
│  ├─ tsconfig.json
│  ├─ utils
│  │  ├─ bcryptUtils.ts
│  │  ├─ encryptPassword.ts
│  │  ├─ generateToken.ts
│  │  ├─ prismaMappers.ts
│  │  └─ userSpecialization.ts
│  ├─ vitest.config.ts
│  └─ _tests_
│     ├─ appointmentTest.ts
│     ├─ billingTests.ts
│     ├─ connTest.ts
│     ├─ doctorTest.ts
│     ├─ logTest.ts
│     ├─ patientTest.ts
│     ├─ reportsController.ts
│     ├─ testSetup.ts
│     ├─ testUtils.ts
│     └─ userController.ts
├─ Credentials.txt
├─ README.md