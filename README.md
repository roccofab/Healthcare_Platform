## Management software for private healthcare companies, featuring a comprehensive range of functions: from medical appointment scheduling to the management of doctors, patients, and users, including a reporting system and a simple invoicing module with integrated print capabilities.



## Main Features:
- **Authentication:**  The application uses Node.js, Express, and bcrypt to verify credentials by comparing the password with its hash, without storing it in plain text.The JWT(JSON Web Token) generated on the backend allows the system to verify the user's identity and role in requests following the login, without needing to resend credentials.
- **Medical Appointment Management:** CREATE-READ-UPDATE-DELETE functions on appointments.
- **Doctors and Users Management:** CREATE-READ-UPDATE-DELETE functions on Doctors and Users, Doctor and User are connected by a 1:1 relationship so one doctor could also be a User at the same time and vice versa.
- **Patients Management:**CREATE-READ-UPDATE-DELETE functions on patients. **Patient must be first stored in the system, then create an appointment for him otherwise the system throws an error.**
- **Billing Management:** CREATE-READ-UPDATE-DELETE functions on Billings. if an appointment has the status PAID the system require to add the Billing.
- **Report System:** Statistics and graphical representation of appointment volume trends, with options to select a time range and generate a financial report.
- **Security**: role-based authorization with ADMIN or EMPLOYEE roles, endpoint protection, and rate limiting of login attempts.

## Technologies:
- **PostgreSQL**: Relational database used for data persistence.
- **Prisma ORM, Prisma Client, Prisma PostgreSQL adapter**: define models and relationships, create schema migrations to apply in the client database, postgreSQL drivers... 
- **Node.js**: runtime enviroment
- **Typescript**: strongly typed programming language  JavaScript based, it helps to detect errors during development.
- **Javascript**: TypeScript and Vue files are compiled into JavaScript files to be read by the browser.
- **Express**: HTTP request/HTTP response handling, API routes, middleware.
- **Vue 3**: JavaScript framework for building advanced and highly responsive UI.
- **Vue Router:** Client-side navigation between pages.
- **Vite**:  Development server and production build tool.
- **Axios Client**: HTTP client used to communicate with the backend API.
- **Pinia**: Application state management, including authentication state.
- **PrimeVue**: UI components and icons.
- **Supertest:** Sends HTTP requests to the Express test application.
- **Vitest and Vue Test Utils:** Unit testing.
- **Playwright:** End-to-end browser testing.
**Docker Desktop**

## Local Usage:
### Prerequisites
- **PostgreSQL:** download it to the official website https://www.postgresql.org/download/
- **Node.js and npm**: install Node.js from the [official website](https://nodejs.org/) or use your operating system's package manager. npm is included with Node.js.
- **Project Files:** download this repository
### Usage
1. Go to **Healtcare_Platform_PW\UI\README.md** in the section **Local Usage** you can check the steps for UI local configuration.

2. Go to **Healtcare_Platform_PW\Backend\README.md** in the section **Local Usage** you can check the steps for Backend local configuration.

## Docker Usage:
### Prerequisites
- **Docker Desktop**

### Usage
- Create a file named **.env.docker** in the root folder with the following variables:

      POSTGRES_DB=healthcare_db
      POSTGRES_USER=healthcare_user
      POSTGRES_PASSWORD=replace_with_a_local_password
      JWT_SECRET=replace_with_a_long_random_secret

 **Replace the example password and JWT secret with your own strong. These credentials configure the PostgreSQL container and the backend;The password and JWT_SECRET should be generated on the fly using random, made-up values ​​for the local environment, without reusing real or production credentials.**

- Build and start the services:

      docker compose --env-file .env.docker up --build -d

- Verify that the services have started:

      docker compose --env-file .env.docker ps

- After the backend is running, create the initial user and doctor records(run this once):

      docker compose --env-file .env.docker exec backend npm run seed:users-doctors

  You can use these credentials to log in for the first time:
   - **Email:** admin@clinic.test
   - **Password:** Password123!

- Open: http://localhost:5173

- API docs: http://localhost:3000/api-docs/



## Architecture:
- **Three-tier client-server architecture:** The separation of the backend, frontend, and data persistence layer ensure modularity, maintainability, reusability, and the separation of concerns.

- **UI and Backend:** the UI comunicate with the Backend through API REST on http, data is swaped in JSON format.The Vue UI uses **Axios** to send requests, while the **Express** backend handles them and returns responses.

- **Backend REST API:** Modular layered and maintanable backend architecture organized around HTTP routes and application data, the backend is divided into: controller, routes, middleware, authentication and autorization handling, application logic for patients, doctors, appointments, billing, and reports.Express organizes operations into routes, controllers, and middleware; Prisma handles data access.

- **Single Page Application Frontend based in Vue.js and Vue Router:**
   -  **Frontend** is organized into views, components, API services, stores(Pinia), and routes(Vue Routers).

   -  **Vue.js**: handle UI Components(.vue)

   -  **Vue Router** handles navigation between views—such as Patients.vue, Appointments.vue, Doctors.vue...—without reloading the entire page.

   -  **Axios client** communicates with the backend via HTTP requests to REST APIs.

   -  **Vite** is the tool used to run and build the frontend:
         - **npm run dev(dev mode)**: Vite starts a local server that serves the app and quickly updates the page when you modify the code.

         - **npm run build(production)**:  Vite creates an optimized version of the app in the `dist` folder, ready to be served to the browser by compiling typescript files, javascript and css code minification....
                  
   - The entry point of the application is the page **index.html**. 

- **Data persistence with postgreSQL and Prisma ORM:** PostgreSQL stores application data. Prisma is an ORM used to define models, relationships and migrations.
In the project, **schema.prisma** defines the data model and enums.

- **3 Docker containers:** UI,Backend,Database which communicate with each other via a Docker network, with the frontend sending requests to the backend and the latter handling data access.
```
Healtcare_Platform_PW
├─ .agents
├─ Backend
│  ├─ .dockerignore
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
│  ├─ Dockerfile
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
│  │  │  ├─ 20261004101515_add_invoice_notes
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
├─ compose.yaml
├─ Credentials.txt
├─ README.md
└─ UI
   ├─ .dockerignore
   ├─ .env.example
   ├─ components.d.ts
   ├─ dist
   │  ├─ assets
   │  │  ├─ index-BhYTQCPC.css
   │  │  ├─ index-DKXznNa8.js
   │  │  ├─ primeicons-C6QP2o4f.woff2
   │  │  ├─ primeicons-DMOk5skT.eot
   │  │  ├─ primeicons-Dr5RGzOO.svg
   │  │  ├─ primeicons-MpK4pl85.ttf
   │  │  └─ primeicons-WjwUDZjB.woff
   │  ├─ favicon.ico
   │  └─ index.html
   ├─ Dockerfile
   ├─ e2e
   │  ├─ tsconfig.json
   │  └─ vue.spec.ts
   ├─ env.d.ts
   ├─ index.html
   ├─ nginx.conf
   ├─ package-lock.json
   ├─ package.json
   ├─ public
   │  └─ favicon.ico
   ├─ README.md
   ├─ src
   │  ├─ api
   │  │  ├─ axios_client.js
   │  │  ├─ axios_client.ts
   │  │  ├─ fetchData.js
   │  │  ├─ fetchData.ts
   │  │  ├─ invoices.js
   │  │  ├─ invoices.ts
   │  │  ├─ post_appointments.js
   │  │  ├─ post_appointments.ts
   │  │  ├─ post_users.js
   │  │  ├─ post_users.ts
   │  │  ├─ reports.js
   │  │  └─ reports.ts
   │  ├─ App.vue
   │  ├─ App.vue.js
   │  ├─ assets
   │  ├─ components
   │  │  ├─ layout
   │  │  │  ├─ AppLayout.vue
   │  │  │  ├─ AppLayout.vue.js
   │  │  │  ├─ authLayout.vue
   │  │  │  ├─ authLayout.vue.js
   │  │  │  ├─ formLayout.vue
   │  │  │  ├─ formLayout.vue.js
   │  │  │  ├─ InvoiceReminder.vue
   │  │  │  └─ InvoiceReminder.vue.js
   │  │  └─ sections
   │  │     ├─ logSection.vue
   │  │     └─ logSection.vue.js
   │  ├─ main.js
   │  ├─ main.ts
   │  ├─ router
   │  │  ├─ index.js
   │  │  └─ index.ts
   │  ├─ shims-vue.d.ts
   │  ├─ stores
   │  │  ├─ appStore.js
   │  │  ├─ appStore.ts
   │  │  ├─ auth.js
   │  │  └─ auth.ts
   │  ├─ styles
   │  │  └─ global.css
   │  ├─ utils
   │  │  ├─ auth.js
   │  │  └─ auth.ts
   │  ├─ views
   │  │  ├─ Appointments.vue
   │  │  ├─ Appointments.vue.js
   │  │  ├─ Billing.vue
   │  │  ├─ Billing.vue.js
   │  │  ├─ Dashboard.vue
   │  │  ├─ Dashboard.vue.js
   │  │  ├─ Doctors.vue
   │  │  ├─ Doctors.vue.js
   │  │  ├─ Login.vue
   │  │  ├─ Login.vue.js
   │  │  ├─ Patients.vue
   │  │  ├─ Patients.vue.js
   │  │  ├─ Reports.vue
   │  │  ├─ Reports.vue.js
   │  │  ├─ Users.vue
   │  │  └─ Users.vue.js
   │  └─ __tests__
   │     ├─ App.spec.js
   │     ├─ App.spec.ts
   │     ├─ PatientsForm.spec.js
   │     └─ PatientsForm.spec.ts
   ├─ test
   │  └─ AppLayout.spec.ts
   ├─ tsconfig.app.json
   ├─ tsconfig.json
   ├─ tsconfig.node.json
   ├─ tsconfig.tsbuildinfo
   └─ vite.config.ts

```