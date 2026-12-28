# StayFinder – Online Accommodation Booking Platform

A full-stack university semester project built with **React**, **Node.js**, **Express.js**, **MongoDB**, **Mongoose**, **JWT**, and **bcryptjs**.

## Tech Stack
- **Frontend (`client/`):** React 18, Vite, React Router DOM, Axios, Plain CSS
- **Backend (`server/`):** Node.js, Express.js, Mongoose, JWT, bcryptjs, CORS, dotenv
- **Database:** MongoDB Community Edition (`stayfinder`)

## MongoDB Collections (3 Total)
1. **`users`** — Stores both normal guests (`role: "user"`) and hosts (`role: "host"`)
2. **`properties`** — Listings linked to a host via `host` (`ObjectId` ref `User`)
3. **`bookings`** — Reservations linked to `user` (`ObjectId` ref `User`) and `property` (`ObjectId` ref `Property`)

## Setup & Run Locally

### 1. Start MongoDB Community Edition
Verify MongoDB is running:
```bash
mongosh
```
Type `exit` to close the shell.

### 2. Run the Backend (`server/`)
```bash
cd stayfinder/server
npm install
cp .env.example .env
# Edit .env and set your own JWT_SECRET
npm run dev
```
Backend runs at **`http://localhost:5000`**.

### 3. Run the Frontend (`client/`)
Open a second terminal:
```bash
cd stayfinder/client
npm install
npm run dev
```
Frontend runs at **`http://localhost:5173`**.

## API Endpoints

### Auth (`/api/auth`)
- `POST /register` — Register as `user` or `host`
- `POST /login` — Log in and receive JWT token
- `POST /logout` — Log out (client clears token)
- `GET /me` — Get current logged-in user (protected)

### Properties (`/api/properties`)
- `GET /` — List all properties (supports `?city=&propertyType=&minPrice=&maxPrice=`)
- `GET /my-properties` — List logged-in host's properties (host only)
- `GET /:id` — Get single property details
- `POST /` — Create a property (host only)
- `PUT /:id` — Update own property (owner host only)
- `DELETE /:id` — Delete own property (owner host only)

### Bookings (`/api/bookings`)
- `GET /my-bookings` — Get logged-in user's bookings (protected)
- `GET /host-bookings` — Get bookings for host's properties (host only)
- `GET /property/:propertyId` — Get confirmed booked date ranges (public)
- `POST /` — Create booking with overlap & price calculation checks (protected)
- `PUT /:id` — Update dates for own confirmed booking (owner only)
- `PATCH /:id/cancel` — Cancel own booking so dates open up (owner only)

## End-to-End Test Checklist
- [ ] Register a **host** and a **user** account; confirm passwords are hashed in `db.users`
- [ ] Host adds, edits, and deletes a property on `/host`
- [ ] Second host gets `403` when trying to edit/delete the first host's property
- [ ] Search by city (case-insensitive), filter by property type and min/max price
- [ ] Guest books a property and sees server-calculated `totalNights` & `totalPrice`
- [ ] Overlapping confirmed booking is blocked (`409 Conflict`)
- [ ] Guest updates dates on `/my-bookings` and price recalculates
- [ ] Guest cancels booking → status becomes `cancelled` and dates become bookable again
- [ ] Host views guest booking history on **Host Dashboard → Guest Bookings**
