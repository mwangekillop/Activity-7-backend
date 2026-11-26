# ICT251 Activity 7 — IT Support Desk Backend (SQLite)

Student number: 202504072
Project: IT Support Desk

This independent Node.js/Express backend uses SQLite for persistent local storage and follows the Activity 6 fields: `id`, `title`, `category`, `description`, `status`.

## Requirements
- Node.js LTS (22.5+ recommended)
- npm
- Postman or another API client

## Local setup
1. Open this folder in VS Code.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env` (or use the included defaults).
5. Run `npm start`.
6. Open `http://localhost:3000/`.

The SQLite database is created automatically at `data/records.db`, and the server creates the table and inserts the eight made-up Activity 6 records if they are not already present.

## Required routes
GET `/`
GET `/health`
GET `/api/records`
GET `/api/records/:id`
POST `/api/records`
PUT `/api/records/:id`
DELETE `/api/records/:id`

## Example POST/PUT JSON
```json
{
  "title": "Broken classroom light",
  "category": "Hardware",
  "description": "The light in Room B12 does not switch on.",
  "status": "Pending"
}
```

Do not send `id` in POST or PUT. The SQLite database generates it.

## Testing sequence
Use Postman: GET `/health`; GET `/api/records`; POST a valid record and save its id; GET that id; PUT that id; DELETE that id; GET it again for 404. Also test invalid input and a non-existent positive id.

## Render
This project is prepared for a Node.js host with a writable persistent disk. Because SQLite is a file database, attach persistent storage on the host if required by the host's current plan; otherwise records can be lost when the service is redeployed or its filesystem is reset.

## Activity 8 integration
Set `CLIENT_ORIGINS` to include the exact HTTPS origin of the deployed Activity 8 frontend (scheme + host, no path and no final slash), then restart/redeploy the backend.

The frontend's `activity6-frontend/js/config.js` must contain the same backend HTTPS base URL, without a trailing slash.

Test the integrated system in this order:
1. Open the frontend and confirm the existing SQLite records load.
2. Add a record and confirm it appears in the page.
3. Refresh the page and confirm the new record remains.
4. View a record.
5. Edit it and save.
6. Delete it.
7. Confirm the changes through `GET /api/records`.
