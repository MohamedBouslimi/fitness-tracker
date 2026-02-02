# Fitness Tracker Frontend

An Angular 17+ frontend application for the Fitness Tracker project, featuring a modern UI with signals, standalone components, and lazy-loaded routes.

## Features

- 📊 **Dashboard** - View workout statistics and summaries
- 🏋️ **Workout Tracking** - Log and view workout history
- 👥 **User Management** - Create and manage users
- 🎨 **Modern UI** - Clean, responsive design with smooth animations

## Tech Stack

- **Angular 17+** with standalone components
- **Signals** for reactive state management
- **Lazy-loaded routes** for optimized performance
- **SCSS** for styling
- **Material Icons** for iconography

## Prerequisites

- Node.js 18+
- npm 9+
- Angular CLI 17+

## Getting Started

### 1. Install Dependencies

```bash
cd fitness-tracker-frontend
npm install
```

### 2. Install Angular CLI (if not already installed)

```bash
npm install -g @angular/cli@17
```

### 3. Start the Development Server

```bash
ng serve
```

The app will be available at `http://localhost:4200`

### 4. Start the Backend

Make sure the Spring Boot backend is running on `http://localhost:8080`

```bash
cd ../fitness-tracker-backend
./mvnw spring-boot:run
```

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # TypeScript interfaces
│   │   └── services/        # API services with signals
│   ├── features/
│   │   ├── dashboard/       # Dashboard component
│   │   ├── users/           # User management components
│   │   └── workouts/        # Workout management components
│   ├── shared/
│   │   └── components/      # Reusable components
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
├── styles.scss
├── main.ts
└── index.html
```

## API Endpoints

The frontend connects to these backend endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/users` | GET | Get all users |
| `/api/users` | POST | Create a user |
| `/api/workouts` | POST | Add a workout |
| `/api/workouts/user/{userId}` | GET | Get workouts by user |
| `/api/dashboard/{userId}` | GET | Get dashboard summary |

## Building for Production

```bash
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm run watch` - Build in watch mode
- `npm test` - Run unit tests

## CORS Configuration

Ensure your Spring Boot backend has CORS enabled for `http://localhost:4200`. Add this to your backend configuration:

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:4200")
            .allowedMethods("GET", "POST", "PUT", "DELETE")
            .allowedHeaders("*");
    }
}
```
