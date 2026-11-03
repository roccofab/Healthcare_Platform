## The User Interface of the healthcare_platform is highly responsive and higly reactive, due to the usage of modern technologies such as typescript and the framework vue.js  It provides an interface to manage and view information about appointments, doctors, patients, users, billing, and reports.UI comunicate with the backend via Rest API, both backend server and backend UI must be running at the same time.

## Main Features

- **Authentication and Login:**
     -The UI sends user credentials to the backend login endpoint.
     -The backend verifies the credentials and returns a time-limited JWT.
     -The UI stores the token and sends it with requests to protected endpoints. 
     -Axios Client: The shared Axios client configures the API base URL and attaches the  stored JWT to requests to protected backend endpoints.

- **Appointments Page:**
      - Create-Read-Update-Delete operations on appointments
      - Each appointment references to one doctor and one patient stored in the system.

- **Doctors Page:**
     - Create-Read-Update-Delete operations on Doctors
     - Doctors can also be created from the Users page by setting the Specialization field to Doctor.

- **Users Page:**
     - Create-Read-Update-Delete operations on Users.
     - 2 roles: ADMIN or EMPLOYEE
     - Users can also be created from the Doctors page.

- **Patient Page:**
     - Create-Read-Update-Delete operations on Patients
     - Search by fiscal code
     - Required to store the patient into the system before creating an appointment or billing for him.

- **Billing Page:**
     - Manage and print invoices linked to existing appointments.
     - The backend provides invoice and payment operations, restricted to authenticated administrators.

- **Reports:**
     - Display appointment counts by period and status, yearly trends, and financial summaries.
     - The backend calculates report data from appointments, payments, and invoices; access is available to authenticated ADMIN and EMPLOYEE users.

- **API Integration:**
     - The UI uses a shared Axios client to send HTTP requests to the backend API.
     - The client adds the JWT to protected requests and handles authentication errors.

- **Vite usage:**
     - During development with `**npm run dev**, Vite starts a local server that serves the UI.
     - During **npm run build** (production): Vite prepares the app files, ready for deployment to a web server for example Nginx or cloudlflare.

## Technologies

- **Vue 3:** JavaScript framework for building the user interface.
- **TypeScript:** Adds static typing to the application.
- **Vite:** Development server and production build tool.
- **Vue Router:** Client-side navigation between pages.
- **Pinia:** Application state management, including authentication state.
- **Axios:** HTTP client used to communicate with the backend API.
- **PrimeVue and PrimeIcons:** UI components and icons.
- **Tailwind CSS**
- **Vitest and Vue Test Utils:** Unit testing.
- **Playwright:** End-to-end browser testing.

## Local Usage

### Prerequisites

- **Node.js and npm**
- **backend**: it's required that the backend is running on your device because the UI needs it to load and save information.

### Setup and start

1. Open command line and go to the UI folder.
2. Install the UI's required packages:

      npm ci


3. **.env.example**
      - Rename file .env.example to **.env**
      - Insert in .env file the following line:

            VITE_API_BASE_URL=/api

     This setting tells the UI where to send its requests. During local use, the UI automatically forwards them to the backend at `http://localhost:3000`.

4. Start the UI in development mode:

       npm run dev

5. Open the local address shown in the command line.

Keep the backend running while using the UI. If the backend is stopped, app stop working.

## Docker Usage
### Prerequisites
-   **Docker Desktop**

-  **Docker compose**

-  **Local copy of this repository**

The project-root **compose.yaml** starts three containers: the UI, the backend, and PostgreSQL. The database data is kept in a Docker volume when the containers are stopped.

1. Install and start Docker Desktop.
2. From the project root, start the application:

        docker compose --env-file .env.docker up --build -d
   

   The .env.docker file must be in the project root and it contains the database and JWT settings described in the Backend README. Do not share or commit this file.

3.If the service is running, open `http://localhost:5173` in your browser.

4. If the service is not running view logs:

        docker compose --env-file .env.docker logs -f backend 

The UI sends API requests to /api. Nginx inside the UI container forwards those requests to the backend container, so the browser does not need to know the backend container address.

To stop the application and keep the database data:


       docker compose --env-file .env.docker down


Do not add **-v** to the command unless you intend to delete the database volume and its data.

## Architecture:
- Client -Server architecture: UI comunicates with the Node.js/Vue backend server through REST API, Vite is the tool used to run and build the frontend

- For production, **npm run build** bundles and optimizes the UI files in **/dist** so they can be served by Nginx or another web server, **Vite** makes the app files available to the UI web server by reducing javascript and css app files size, compiling typescript files and vue components to javascript and CSS files...

- The code is organized into views, components, API services, stores(Pinia), and routes(Vue Routers).

- **Axios Client** handles HTTP requests and authentication tokens.

- In Docker, Nginx serves the built UI files and forwards /api requests to the backend container. Docker Compose starts the UI, backend, and PostgreSQL services.


## Structure
UI/
├── e2e/
│   ├── tsconfig.json
│   └── vue.spec.ts
├── public/
│   └── favicon.ico
├── src/
│   ├── api/
│   │   ├── axios_client.ts
│   │   ├── fetchData.ts
│   │   ├── invoices.ts
│   │   ├── post_appointments.ts
│   │   ├── post_users.ts
│   │   └── reports.ts
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.vue
│   │   │   ├── authLayout.vue
│   │   │   ├── formLayout.vue
│   │   │   └── InvoiceReminder.vue
│   │   └── sections/
│   │       └── logSection.vue
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   │   ├── appStore.ts
│   │   └── auth.ts
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   └── auth.ts
│   ├── views/
│   │   ├── Appointments.vue
│   │   ├── Billing.vue
│   │   ├── Dashboard.vue
│   │   ├── Doctors.vue
│   │   ├── Login.vue
│   │   ├── Patients.vue
│   │   ├── Reports.vue
│   │   └── Users.vue
│   ├── __tests__/
│   │   ├── App.spec.ts
│   │   └── PatientsForm.spec.ts
│   ├── App.vue
│   └── main.ts
├── test/
│   └── AppLayout.spec.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── index.html
├── nginx.conf
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts