# Overview

This is an intelligent chatbot application built as a full-stack solution with PDF document management and web search capabilities. The system allows users to upload and organize PDF documents, perform semantic search within their document library, conduct web searches across multiple search engines, and receive AI-generated responses based on both local document content and web search results. The application emphasizes using free and local resources without relying on paid APIs, implementing local embeddings for semantic search and integrating with free search APIs like DuckDuckGo and Brave Search.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation via @hookform/resolvers

## Backend Architecture
- **Runtime**: Node.js with Express.js for API routes
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **File Processing**: Multer for file uploads with PDF filtering and size limits
- **Authentication**: Custom session-based authentication with in-memory storage fallback
- **API Structure**: RESTful endpoints for users, documents, chats, and messages

## Data Storage Solutions
- **Primary Database**: PostgreSQL with pgvector extension for vector embeddings storage
- **Schema Design**: 
  - Users table for authentication
  - Documents table with vector embeddings field (384 dimensions)
  - Chats and Messages tables for conversation history
  - Foreign key relationships with cascade deletion
- **File Storage**: Local filesystem for uploaded PDF files
- **Vector Storage**: Native pgvector support for similarity search operations

## Authentication and Authorization
- **Strategy**: Email/password authentication with custom implementation
- **Session Management**: In-memory session storage (development) with PostgreSQL session store capability
- **Security**: Password hashing, input validation, and protected API routes
- **User Context**: Client-side user state management with localStorage persistence

## AI and Machine Learning Components
- **Embeddings Model**: all-MiniLM-L6-v2 via @xenova/transformers for local embedding generation
- **PDF Processing**: pdf-parse library for text extraction from uploaded documents
- **Semantic Search**: Cosine similarity search using pgvector for document retrieval
- **Response Generation**: Planned integration with local language models or snippet-based responses

## Web Search Integration
- **Search APIs**: 
  - DuckDuckGo API (no API key required)
  - Brave Search API (free tier with 2000 requests/month)
- **Search Strategy**: Multi-engine search capability with result aggregation
- **Response Format**: Structured web results with title, URL, snippet, and favicon

## Development and Build System
- **Build Tool**: Vite for frontend bundling with React plugin
- **TypeScript**: Full TypeScript support with strict configuration
- **Development**: Hot module replacement and runtime error overlay
- **Production**: ESBuild for server bundling with external packages
- **Database Migrations**: Drizzle Kit for schema management and migrations

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18+ with TypeScript, React DOM, React Hook Form
- **Build Tools**: Vite, ESBuild, PostCSS, Autoprefixer
- **UI Framework**: Tailwind CSS, shadcn/ui, Radix UI primitives

## Backend Services
- **Database**: Neon Database (serverless PostgreSQL) via @neondatabase/serverless
- **ORM**: Drizzle ORM with PostgreSQL dialect and pgvector support
- **Session Storage**: connect-pg-simple for PostgreSQL session management

## AI and Processing Libraries
- **Embeddings**: @xenova/transformers for local model execution
- **PDF Processing**: pdf-parse for text extraction from PDF documents
- **Vector Operations**: Built-in pgvector functions for similarity search

## Search APIs
- **Web Search**: 
  - DuckDuckGo search (no authentication required)
  - Brave Search API (requires free API key)
- **HTTP Client**: Native fetch API for web requests

## Development Tools
- **Type Safety**: Zod for runtime validation and schema generation
- **Database Tooling**: Drizzle Kit for migrations and schema management
- **Development**: @replit/vite-plugin-runtime-error-modal for error handling
- **File Upload**: Multer for handling multipart/form-data uploads

## UI and UX Libraries
- **Icons**: Lucide React for consistent iconography
- **Components**: Extensive Radix UI primitive collection
- **Utilities**: class-variance-authority for component variants, clsx for conditional classes
- **Date Handling**: date-fns for date formatting and manipulation