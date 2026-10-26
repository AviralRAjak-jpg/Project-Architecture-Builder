import { ArchitecturePreset } from '../types/project';

export const ARCHITECTURE_PRESETS: ArchitecturePreset[] = [
  {
    id: 'nextjs-saas',
    title: 'Next.js 15 Full-Stack SaaS',
    category: 'Full-Stack',
    description: 'Modern App Router architecture with Server Actions, Prisma ORM, Tailwind CSS, Auth, and Stripe webhooks.',
    techStack: ['Next.js 15', 'TypeScript', 'Prisma', 'PostgreSQL', 'Tailwind CSS', 'NextAuth'],
    pattern: 'App Router & Server Actions',
    iconName: 'LayoutGrid',
    sampleInput: `nextjs-saas-platform/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── analytics/page.tsx
│   │   └── settings/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   └── webhooks/stripe/route.ts
│   ├── layout.tsx
│   ├── globals.css
│   └── page.tsx
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── modal.tsx
│   ├── dashboard/
│   │   ├── header.tsx
│   │   └── sidebar.tsx
│   └── providers.tsx
├── lib/
│   ├── db.ts
│   ├── auth.ts
│   └── stripe.ts
├── prisma/
│   └── schema.prisma
├── public/
│   └── favicon.ico
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── README.md
├── tailwind.config.ts
└── tsconfig.json`,
  },
  {
    id: 'fastapi-clean-arch',
    title: 'FastAPI Clean Architecture',
    category: 'Backend API',
    description: 'Production-ready Python FastAPI service using Domain-Driven Design, Repository Pattern, SQLAlchemy, Alembic, and Pytest.',
    techStack: ['Python 3.11', 'FastAPI', 'SQLAlchemy 2.0', 'Pydantic v2', 'Alembic', 'PostgreSQL', 'Docker'],
    pattern: 'Clean Architecture (DDD)',
    iconName: 'Server',
    sampleInput: `fastapi-backend-service/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── security.py
│   │   └── database.py
│   ├── domain/
│   │   ├── __init__.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   └── order.py
│   │   └── schemas/
│   │       ├── __init__.py
│   │       ├── user.py
│   │       └── order.py
│   ├── repositories/
│   │   ├── __init__.py
│   │   ├── base.py
│   │   └── user_repository.py
│   ├── services/
│   │   ├── __init__.py
│   │   └── auth_service.py
│   └── api/
│       ├── __init__.py
│       ├── v1/
│       │   ├── __init__.py
│       │   ├── router.py
│       │   ├── endpoints/
│       │   │   ├── __init__.py
│       │   │   ├── auth.py
│       │   │   └── users.py
│       │   └── deps.py
├── alembic/
│   ├── env.py
│   └── versions/
│       └── .gitkeep
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   └── test_auth.py
├── .env.example
├── .gitignore
├── alembic.ini
├── Dockerfile
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── requirements.txt`,
  },
  {
    id: 'microservices-docker',
    title: 'Microservices with API Gateway',
    category: 'DevOps & Microservices',
    description: 'Event-driven architecture with Auth Service, Product Service, Order Service, RabbitMQ message broker, and Nginx Gateway.',
    techStack: ['Docker Compose', 'Node.js', 'Go', 'Python', 'RabbitMQ', 'Redis', 'Nginx'],
    pattern: 'Microservices & API Gateway',
    iconName: 'Network',
    sampleInput: `ecommerce-microservices/
├── services/
│   ├── api-gateway/
│   │   ├── nginx.conf
│   │   └── Dockerfile
│   ├── auth-service/
│   │   ├── src/
│   │   │   ├── controllers/auth.controller.ts
│   │   │   ├── routes/auth.routes.ts
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── Dockerfile
│   ├── product-service/
│   │   ├── cmd/
│   │   │   └── main.go
│   │   ├── internal/
│   │   │   ├── handler/product.go
│   │   │   └── store/db.go
│   │   ├── go.mod
│   │   └── Dockerfile
│   └── order-service/
│       ├── app/
│       │   ├── main.py
│       │   └── worker.py
│       ├── requirements.txt
│       └── Dockerfile
├── shared/
│   ├── proto/
│   │   └── order.proto
│   └── events/
│       └── message_types.json
├── scripts/
│   ├── init-db.sh
│   └── seed-data.sh
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md`,
  },
  {
    id: 'react-native-expo',
    title: 'React Native & Expo Router',
    category: 'Mobile',
    description: 'Cross-platform iOS and Android mobile app architecture with Expo Router, Zustand state, TypeScript, and NativeWind.',
    techStack: ['React Native', 'Expo SDK 51', 'Expo Router', 'TypeScript', 'Zustand', 'NativeWind'],
    pattern: 'File-based Routing & Feature Modules',
    iconName: 'Smartphone',
    sampleInput: `expo-mobile-app/
├── app/
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── sign-in.tsx
│   │   └── sign-up.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── explore.tsx
│   │   └── profile.tsx
│   ├── _layout.tsx
│   └── +not-found.tsx
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── Input.tsx
│   └── Header.tsx
├── constants/
│   ├── Colors.ts
│   └── Config.ts
├── hooks/
│   ├── useAuth.ts
│   └── useColorScheme.ts
├── store/
│   └── useAppStore.ts
├── services/
│   └── api.ts
├── assets/
│   ├── icon.png
│   └── splash.png
├── .gitignore
├── app.json
├── package.json
├── README.md
└── tsconfig.json`,
  },
  {
    id: 'golang-clean-rest',
    title: 'Go REST & gRPC Service',
    category: 'Systems',
    description: 'High-throughput Go backend following Standard Go Project Layout with Chi router, gRPC server, sqlc, and Docker.',
    techStack: ['Go 1.22', 'Chi Router', 'gRPC', 'Protobuf', 'sqlc', 'PostgreSQL', 'Docker'],
    pattern: 'Standard Go Layout (Hexagonal)',
    iconName: 'Cpu',
    sampleInput: `go-backend-api/
├── cmd/
│   ├── api/
│   │   └── main.go
│   └── worker/
│       └── main.go
├── internal/
│   ├── config/
│   │   └── config.go
│   ├── handler/
│   │   ├── http/
│   │   │   ├── router.go
│   │   │   └── user_handler.go
│   │   └── grpc/
│   │       └── user_server.go
│   ├── service/
│   │   └── user_service.go
│   ├── repository/
│   │   ├── db.go
│   │   └── user_repository.go
│   └── models/
│       └── user.go
├── pkg/
│   ├── logger/
│   │   └── logger.go
│   └── response/
│       └── json.go
├── api/
│   └── proto/
│       └── user.proto
├── migrations/
│   └── 000001_init.up.sql
├── .env.example
├── .gitignore
├── Dockerfile
├── Makefile
├── go.mod
├── go.sum
└── README.md`,
  },
];
