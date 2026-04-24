# BFHL Tree Builder — Full Stack Challenge

A full-stack application that processes node relationships, constructs hierarchical tree structures, detects cycles, and identifies invalid/duplicate entries.

---

## Project Structure

```
srm-fullstack-challenge/
├── backend/           # Node.js + Express REST API
│   ├── server.js
│   └── package.json
└── frontend/          # React + Vite UI
    ├── src/
    │   ├── App.jsx
    │   └── index.css
    └── index.html
```

---

## Backend — REST API

### Run Locally

```bash
cd backend
npm install
npm start
# Runs on http://localhost:3000
```

### Endpoint

**POST** `/bfhl`

**Request:**
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

**Response:**
```json
{
  "user_id": "varun_24042026",
  "email_id": "varun@example.com",
  "college_roll_number": "SRM123456",
  "hierarchies": [
    {
      "root": "A",
      "tree": { "B": { "D": {} }, "C": {} },
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

---

## Processing Rules

| Rule | Description |
|------|-------------|
| Valid format | `X->Y` where X and Y are single uppercase letters A–Z |
| Invalid entries | Wrong format, numbers, self-loops, missing nodes → collected in `invalid_entries` |
| Duplicate edges | First occurrence kept; rest stored in `duplicate_edges` |
| Multi-parent | Only first parent edge used for a child node |
| Cycle detection | Cycle groups → `"tree": {}`, `"has_cycle": true` |
| Depth | Number of nodes on longest root-to-leaf path |

---

## Frontend

### Run Locally

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### Input Formats Supported

**JSON Array:**
```
["A->B", "A->C", "B->D"]
```

**Comma / Newline Separated:**
```
A->B, A->C, B->D
```

---

## Test Cases

**Tree (A→B, A→C, B→D):**
- Root: A, Depth: 3
- Hierarchy: A → {B → {D}, C}

**Cycle (A→B, B→C, C→A):**
- `has_cycle: true`, `tree: {}`

**Mixed Input (1→2, A→A, A→B, A→B):**
- `invalid_entries: ["1->2", "A->A"]`
- `duplicate_edges: ["A->B"]`
