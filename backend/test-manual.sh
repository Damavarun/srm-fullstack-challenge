#!/bin/bash
# Manual API Testing Script for BFHL

echo "================================"
echo "BFHL API Manual Test Suite"
echo "================================"

BASE_URL="http://localhost:3000"

# Test 1: Simple Tree
echo -e "\n[TEST 1] Simple Tree A->B->C"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C"]}'
echo -e "\n"

# Test 2: Multiple Trees
echo -e "\n[TEST 2] Multiple Independent Trees"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","X->Y","X->Z"]}'
echo -e "\n"

# Test 3: Cycle Detection
echo -e "\n[TEST 3] Cycle Detection A->B->C->A"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C","C->A"]}'
echo -e "\n"

# Test 4: Invalid Entries
echo -e "\n[TEST 4] Invalid Entries (numbers, self-loops, wrong format)"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["1->2","A->A","hello","A->"]}'
echo -e "\n"

# Test 5: Duplicate Edges
echo -e "\n[TEST 5] Duplicate Edges"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->B","A->B"]}'
echo -e "\n"

# Test 6: Whitespace Trimming
echo -e "\n[TEST 6] Whitespace Trimming"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":[" A->B "," C->D  "]}'
echo -e "\n"

# Test 7: Multi-parent Rule
echo -e "\n[TEST 7] Multi-parent (first parent wins)"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->D","B->D","D->E"]}'
echo -e "\n"

# Test 8: Complex Example from Spec
echo -e "\n[TEST 8] Complex Example (trees + cycles + errors)"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": [
      "A->B","A->C","B->D","C->E","E->F",
      "X->Y","Y->Z","Z->X",
      "P->Q","Q->R",
      "G->H","G->H","G->I",
      "hello","1->2","A->"
    ]
  }'
echo -e "\n"

# Test 9: Health Check
echo -e "\n[TEST 9] Health Check (GET /bfhl)"
curl -X GET $BASE_URL/bfhl
echo -e "\n"

# Test 10: Empty Array
echo -e "\n[TEST 10] Empty Array"
curl -X POST $BASE_URL/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":[]}'
echo -e "\n"

echo "================================"
echo "Tests Complete!"
echo "================================"
