# BFHL Full Stack Challenge — Complete Testing Guide

## Overview

This guide covers all testing approaches for the BFHL project:
- **Unit Tests** (Automated with Jest)
- **Manual Tests** (cURL/Postman)
- **Frontend Tests** (Manual UI testing)
- **Integration Tests** (API + Frontend)
- **Performance Tests** (Response time validation)

---

## Backend Testing

### 1. Setup (One-time)

```bash
cd backend
npm install
```

This installs Jest and Supertest for API testing.

---

### 2. Run Automated Tests

```bash
npm test
```

This runs all test cases in `__tests__/bfhl.test.js`.

**Expected Output:**
```
PASS  __tests__/bfhl.test.js (12.5s)
  POST /bfhl
    Valid Trees
      ✓ should handle simple tree A->B->C (45ms)
      ✓ should handle multiple trees in one input (35ms)
      ...
    Cycle Detection
      ✓ should detect simple cycle A->B->C->A (32ms)
      ...
    [Total: 50+ test cases]

Tests:       50 passed, 50 total
Snapshots:   0 total
Time:        12.5s
```

**Watch Mode** (auto-rerun on file changes):
```bash
npm run test:watch
```

---

### 3. Manual Testing with cURL

Start the server:
```bash
npm start
# Server runs on http://localhost:3000
```

In another terminal, run individual tests:

**Test 1: Simple Tree**
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C"]}'
```

**Expected Response:**
```json
{
  "user_id": "damavarun",
  "email_id": "vd5777@srmist.edu.in",
  "college_roll_number": "RA2311003011322",
  "hierarchies": [
    {
      "root": "A",
      "tree": {"A": {"B": {"C": {}}}},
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

**Test 2: Cycle Detection**
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C","C->A"]}'
```

**Expected:** `has_cycle: true, tree: {}`

---

**Test 3: Invalid + Duplicates**
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->B","1->2","A->A","hello"]}'
```

**Expected:**
```json
{
  "invalid_entries": ["1->2", "A->A", "hello"],
  "duplicate_edges": ["A->B"],
  ...
}
```

---

**Test 4: Health Check**
```bash
curl -X GET http://localhost:3000/bfhl
```

**Expected:** `{"operation_code": 1}`

---

### 4. Using Postman

1. **Install Postman** (if not already installed)
2. **Create New Request:**
   - Method: `POST`
   - URL: `http://localhost:3000/bfhl`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "data": ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X"]
     }
     ```
3. Click **Send** and verify response

---

## Frontend Testing

### 1. Setup

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### 2. Manual Testing Checklist

- [ ] **Input Field** 
  - Can paste JSON array: `["A->B", "A->C", "B->D"]`
  - Can paste comma-separated: `A->B, A->C, B->D`
  - Can paste newline-separated: 
    ```
    A->B
    A->C
    B->D
    ```

- [ ] **Submit Button**
  - Calls API successfully
  - Shows loading state while fetching
  - Displays response on success

- [ ] **Response Display**
  - Shows tree hierarchy
  - Shows invalid entries (if any)
  - Shows duplicate edges (if any)
  - Shows summary (total_trees, total_cycles, largest_tree_root)

- [ ] **Error Handling**
  - Shows error message if API is down
  - Shows error message for invalid JSON
  - Shows error message for network failures

### 3. Test Cases to Try in Frontend

**Case 1: Valid Tree**
```
A->B, A->C, B->D
```
Expected: Shows tree with root A, depth 3

**Case 2: Cycle**
```
A->B, B->C, C->A
```
Expected: Shows cycle indicator, empty tree

**Case 3: Mixed (valid + invalid)**
```
A->B, A->C, 1->2, A->A, hello
```
Expected: Shows tree + invalid entries list

**Case 4: Multiple Trees**
```
A->B, A->C, X->Y, X->Z, P->Q
```
Expected: Shows 3 separate trees

**Case 5: Complex Example**
```json
["A->B", "A->C", "B->D", "C->E", "E->F", "X->Y", "Y->Z", "Z->X", "P->Q", "Q->R", "G->H", "G->H", "G->I", "hello", "1->2", "A->"]
```
Expected: Full response with all components

---

## Integration Testing

### Test Full Flow

1. **Start Backend:**
   ```bash
   cd backend && npm start
   ```

2. **Start Frontend:**
   ```bash
   cd frontend && npm run dev
   ```

3. **Test in Browser:**
   - Open `http://localhost:5173`
   - Paste test data
   - Click Submit
   - Verify response matches API response

4. **Test CORS:**
   - Open browser DevTools (F12)
   - Go to Console tab
   - No CORS errors should appear

---

## Performance Testing

### Measure Response Time

```bash
# Using curl with timing
curl -w "Total time: %{time_total}s\n" \
  -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C","C->D",...]}' 
```

**Requirement:** Response time < 3 seconds for up to 50 nodes

### Test with 50 Nodes

```bash
# Generate 50 edge array
{
  "data": ["A->B", "B->C", "C->D", "D->E", ..., "X->Y"]
}
```

Verify response time stays under 3 seconds.

---

## Automated Test Coverage

Current test file (`__tests__/bfhl.test.js`) covers:

✅ Valid Trees (simple, multiple, complex)  
✅ Cycle Detection (simple, multiple)  
✅ Invalid Entries (numbers, self-loops, wrong format, etc.)  
✅ Duplicate Edges (recording deduplication)  
✅ Multi-parent Rule (first parent wins)  
✅ Whitespace Trimming  
✅ Summary Calculations (largest tree, tiebreaker)  
✅ Error Handling (malformed requests)  
✅ Health Check (GET /bfhl)  

**Total: 50+ test cases**

---

## Continuous Testing Workflow

### Development Mode

```bash
# Terminal 1: Backend with auto-reload
cd backend
npm install -g nodemon
nodemon server.js

# Terminal 2: Run tests in watch mode
cd backend
npm run test:watch

# Terminal 3: Frontend dev server
cd frontend
npm run dev
```

### Before Submission

```bash
# 1. Run all tests
cd backend
npm test

# 2. Check for any failures
# 3. Test manually with complex examples
# 4. Verify CORS is enabled
# 5. Deploy and test live endpoint
```

---

## Debugging Test Failures

If a test fails:

1. **Read the error message carefully**
   ```
   ✕ should handle simple tree (includes error details)
   ```

2. **Run the test in isolation:**
   ```bash
   npx jest --testNamePattern="should handle simple tree"
   ```

3. **Add console logs** in `server.js` to debug:
   ```js
   console.log('Data received:', data);
   console.log('Parsed edges:', parent_map);
   ```

4. **Test manually** with same input:
   ```bash
   curl ... -d '{"data":["A->B"]}'
   ```

---

## Summary

| Testing Method | When to Use | Command |
|---|---|---|
| **Automated Tests** | After any code change | `npm test` |
| **Watch Tests** | During development | `npm run test:watch` |
| **Manual cURL** | Quick validation | `curl ...` |
| **Postman** | Visual testing | Manual |
| **Frontend UI** | End-to-end testing | `npm run dev` |
| **Performance** | Before deployment | `curl -w ...` |

---

## Checklist Before Submission

- [ ] All automated tests pass (`npm test`)
- [ ] Manual API tests work with cURL
- [ ] Frontend displays responses correctly
- [ ] CORS enabled (test from different origin)
- [ ] Response time < 3 seconds
- [ ] No hardcoded responses (all dynamic)
- [ ] Error handling works (invalid inputs, network failures)
- [ ] API and Frontend deployed
- [ ] GitHub repo contains all code
