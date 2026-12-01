# Food Ordering API

A simple Node.js + Express REST API for learning Postman API testing and GitHub version control. Data persists locally in `src/data/db.json`.

## Requirements
- Node.js 18+
- npm
- Postman
- Git (for GitHub)

## Run on Windows PowerShell
```powershell
cd food-ordering-api
npm install
Copy-Item .env.example .env
npm run dev
```
API base URL: `http://localhost:5000/api`

Test: `GET http://localhost:5000/api/health`

## Import Postman files
1. Open Postman and click **Import**.
2. Import `postman/Food-Ordering-API.postman_collection.json`.
3. Import `postman/Food-Ordering-API.postman_environment.json`.
4. Select the **Food Ordering Local** environment.
5. Send the health check request first.

## Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/foods` | List foods; optional `?category=Rice` |
| GET | `/api/foods/:id` | Get food |
| POST | `/api/foods` | Create food |
| PUT | `/api/foods/:id` | Update food |
| DELETE | `/api/foods/:id` | Delete food |
| GET | `/api/customers` | List customers |
| POST | `/api/customers` | Register customer |
| GET | `/api/orders` | List orders |
| GET | `/api/orders/:id` | Get order |
| POST | `/api/orders` | Place order |
| PATCH | `/api/orders/:id/status` | Update order status |
| DELETE | `/api/orders/:id` | Delete order |

## Example: place an order
`POST http://localhost:5000/api/orders`
Header: `Content-Type: application/json`
```json
{
  "customerId": 1,
  "items": [
    { "foodId": 1, "quantity": 2 },
    { "foodId": 4, "quantity": 1 }
  ]
}
```
Expected: HTTP `201`; total is calculated by the API.

## Negative test ideas
- `GET /api/foods/999` → `404`
- Create food without required fields or with a negative price → `400`
- Register the same customer email twice → `409`
- Place order with an unknown customer → `404`
- Place order with invalid food ID or quantity zero → `400`
- Update status to `shipped` → `400`

## Push to GitHub
Create a new **empty** repository on GitHub named `food-ordering-api` (do not initialize it with a README). In this folder, run:
```powershell
git init
git add .
git commit -m "Initial food ordering API"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/food-ordering-api.git
git push -u origin main
```
Replace `YOUR_USERNAME` with your GitHub username and authenticate when Git prompts you. Never commit passwords or access tokens.

## Limitations
This is a local demo/testing project, not a production system. It has no authentication, payment gateway or production database.
