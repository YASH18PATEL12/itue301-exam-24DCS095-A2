# SwiftParcel Courier System

## Requirements
Node.js 18+, MongoDB local or Atlas.

## Setup
1. Open two VS Code terminals.
2. Backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit MONGO_URI and JWT_SECRET in .env
   npm run seed
   npm start
   ```
3. Frontend:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```
4. Open the Vite URL shown in terminal.

Seed creates three hubs and demo agent:
- Agent email: agent@swiftparcel.com
- Agent password: Agent@123
Change this password for any real deployment.

Register a customer from the UI. Login and book parcels.

## Task 1
React Router pages, AuthContext, ProtectedRoute, reusable ParcelCard, controlled booking form and derived charge estimate.

## Task 2
MyParcels fetches from the API with loading/error states and a client-side status filter. AgentPanel uses React.lazy and Suspense. Run `npm run build` in frontend and note the separate AgentPanel chunk in the output.

## Task 3
REST API endpoints are under `/api/v1`. requestLogger, authGuard, authorize and validateParcel middleware are included. Richardson Maturity Model: Level 2, because the API uses resource-based URLs and HTTP verbs/status codes, but does not implement HATEOAS links.

## Task 4
Customer, Hub and Parcel Mongoose models include validation and timestamps. Parcel has the customer/date compound index. Server computes charge and tracking ID. Invalid data returns useful errors.

## Task 5
GET /api/v1/hubs uses node-cache (60-second TTL) and X-Cache MISS/HIT. Hub updates invalidate the cache. Parcel booking emits a parcel-booked event; notification listener simulates an asynchronous SMS.

### Cache timing evidence
Use Postman/Thunder Client to call GET /api/v1/hubs six times. Record 3 MISS and 3 HIT response times here:
| Request | 1 | 2 | 3 | Average |
|---|---:|---:|---:|---:|
| MISS (ms) | | | | |
| HIT (ms) | | | | |

### Bundle evidence
Run build before/after lazy loading if your examiner requires a comparison. Current build contains a separate AgentPanel chunk.
| Build | Main JS bundle |
|---|---|
| Before lazy loading | Record your measured value |
| After lazy loading | Record your measured value |

### Scaling analysis
With three backend instances, each process has its own node-cache, so cached hub data can become inconsistent. Replace it with shared Redis and invalidate the shared key on updates. An in-process EventEmitter only reaches listeners in the same instance, so replace it with a message broker/queue such as RabbitMQ, Kafka or Redis Streams. This keeps API instances stateless and lets background workers consume events independently.

## Required report screenshots
Capture your own evidence: MyParcels with status badges/filter, POST parcel 201, a 400/409 response, build output with AgentPanel chunk, Network Slow 3G lazy chunk, X-Cache MISS/HIT headers, notification logs, and MongoDB saved Parcel.
