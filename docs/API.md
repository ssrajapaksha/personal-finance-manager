# API Documentation

## Authentication

All API endpoints (except authentication) require a valid session. Include the session token in requests.

### Error Responses

All endpoints return consistent error responses:

\`\`\`json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
\`\`\`

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## Accounts API

### GET /api/accounts

Get all accounts for the authenticated user.

**Response:**
\`\`\`json
[
  {
    "id": "account_id",
    "name": "Checking Account",
    "type": "CHECKING",
    "balance": 1500.00,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
\`\`\`

### POST /api/accounts

Create a new account.

**Request Body:**
\`\`\`json
{
  "name": "Savings Account",
  "type": "SAVINGS",
  "balance": 5000.00
}
\`\`\`

**Response:**
\`\`\`json
{
  "id": "new_account_id",
  "name": "Savings Account",
  "type": "SAVINGS",
  "balance": 5000.00,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
\`\`\`

### PUT /api/accounts/[id]

Update an existing account.

**Request Body:**
\`\`\`json
{
  "name": "Updated Account Name",
  "type": "CHECKING"
}
\`\`\`

### DELETE /api/accounts/[id]

Delete an account. Returns `204 No Content` on success.

## Transactions API

### GET /api/transactions

Get transactions with optional filtering.

**Query Parameters:**
- `search` - Search in description or merchant
- `category` - Filter by category ID
- `account` - Filter by account ID
- `startDate` - Filter from date (YYYY-MM-DD)
- `endDate` - Filter to date (YYYY-MM-DD)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 50)

**Response:**
\`\`\`json
{
  "transactions": [
    {
      "id": "transaction_id",
      "description": "Grocery Store",
      "amount": -45.67,
      "date": "2024-01-15T00:00:00Z",
      "merchant": "Whole Foods",
      "accountId": "account_id",
      "categoryId": "category_id",
      "account": {
        "name": "Checking Account",
        "type": "CHECKING"
      },
      "category": {
        "name": "Food & Dining",
        "color": "#ff6b6b"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "pages": 3
  }
}
\`\`\`

### POST /api/transactions

Create a new transaction.

**Request Body:**
\`\`\`json
{
  "description": "Coffee Shop",
  "amount": -4.50,
  "date": "2024-01-15T10:30:00Z",
  "merchant": "Starbucks",
  "accountId": "account_id",
  "categoryId": "category_id"
}
\`\`\`

### POST /api/transactions/import

Import transactions from CSV.

**Request Body (multipart/form-data):**
- `file` - CSV file
- `mapping` - JSON string with column mapping

**Mapping Format:**
\`\`\`json
{
  "date": 0,
  "description": 1,
  "amount": 2,
  "account": 3,
  "category": 4,
  "merchant": 5
}
\`\`\`

**Response:**
\`\`\`json
{
  "imported": 45,
  "skipped": 2,
  "errors": [
    {
      "row": 3,
      "error": "Invalid date format"
    }
  ]
}
\`\`\`

## Categories API

### GET /api/categories

Get all categories for the authenticated user.

**Response:**
\`\`\`json
[
  {
    "id": "category_id",
    "name": "Food & Dining",
    "color": "#ff6b6b",
    "createdAt": "2024-01-01T00:00:00Z",
    "_count": {
      "transactions": 25
    }
  }
]
\`\`\`

### POST /api/categories

Create a new category.

**Request Body:**
\`\`\`json
{
  "name": "Entertainment",
  "color": "#4ecdc4"
}
\`\`\`

## Budgets API

### GET /api/budgets

Get all budgets for the authenticated user.

**Response:**
\`\`\`json
[
  {
    "id": "budget_id",
    "name": "January 2024",
    "month": "2024-01",
    "totalBudget": 3000.00,
    "totalSpent": 2450.00,
    "items": [
      {
        "id": "item_id",
        "categoryId": "category_id",
        "budgetAmount": 500.00,
        "spent": 450.00,
        "category": {
          "name": "Food & Dining",
          "color": "#ff6b6b"
        }
      }
    ]
  }
]
\`\`\`

### POST /api/budgets

Create a new budget.

**Request Body:**
\`\`\`json
{
  "name": "February 2024",
  "month": "2024-02",
  "items": [
    {
      "categoryId": "category_id",
      "budgetAmount": 600.00
    }
  ]
}
\`\`\`

## Rules API

### GET /api/rules

Get all categorization rules for the authenticated user.

**Response:**
\`\`\`json
[
  {
    "id": "rule_id",
    "name": "Grocery Stores",
    "pattern": "grocery|supermarket|whole foods",
    "field": "DESCRIPTION",
    "categoryId": "category_id",
    "isActive": true,
    "category": {
      "name": "Food & Dining",
      "color": "#ff6b6b"
    }
  }
]
\`\`\`

### POST /api/rules

Create a new categorization rule.

**Request Body:**
\`\`\`json
{
  "name": "Gas Stations",
  "pattern": "shell|exxon|chevron|gas",
  "field": "MERCHANT",
  "categoryId": "category_id"
}
\`\`\`

### POST /api/rules/apply

Apply all active rules to uncategorized transactions.

**Response:**
\`\`\`json
{
  "applied": 15,
  "rules": [
    {
      "ruleId": "rule_id",
      "ruleName": "Grocery Stores",
      "transactionsUpdated": 8
    }
  ]
}
\`\`\`

## Data Models

### Account Types
- `CHECKING` - Checking account
- `SAVINGS` - Savings account  
- `CREDIT_CARD` - Credit card
- `INVESTMENT` - Investment account

### Rule Fields
- `DESCRIPTION` - Match against transaction description
- `MERCHANT` - Match against merchant name
- `AMOUNT` - Match against transaction amount (not implemented)

### Pattern Matching
Rules use case-insensitive regular expressions for pattern matching. Common patterns:
- `grocery|supermarket` - Match either word
- `^starbucks` - Match beginning of string
- `\.com$` - Match end of string
- `\d+` - Match numbers
