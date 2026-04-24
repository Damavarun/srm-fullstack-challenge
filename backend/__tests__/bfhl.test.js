const request = require('supertest');
const app = require('../server');

describe('POST /bfhl', () => {
    
    describe('Valid Trees', () => {
        test('should handle simple tree A->B->C', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'B->C'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.hierarchies).toHaveLength(1);
            expect(res.body.hierarchies[0].root).toBe('A');
            expect(res.body.hierarchies[0].depth).toBe(3);
            expect(res.body.hierarchies[0].has_cycle).toBeUndefined();
            expect(res.body.invalid_entries).toHaveLength(0);
            expect(res.body.duplicate_edges).toHaveLength(0);
        });

        test('should handle multiple trees in one input', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'A->C', 'X->Y', 'X->Z'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.hierarchies).toHaveLength(2);
            expect(res.body.summary.total_trees).toBe(2);
        });

        test('should handle tree with multiple children (diamond-like)', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'A->C', 'B->D', 'C->D'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.hierarchies).toHaveLength(1);
            expect(res.body.hierarchies[0].root).toBe('A');
            expect(res.body.hierarchies[0].depth).toBe(3);
            // C->D should be discarded (D already has parent B)
            expect(res.body.invalid_entries).toHaveLength(0);
        });

        test('should calculate depth correctly for complex tree', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'A->C', 'B->D', 'C->E', 'E->F'] });

            expect(res.statusCode).toBe(200);
            // Longest path: A->C->E->F (depth 4)
            expect(res.body.hierarchies[0].depth).toBe(4);
        });
    });

    describe('Cycle Detection', () => {
        test('should detect simple cycle A->B->C->A', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'B->C', 'C->A'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.hierarchies).toHaveLength(1);
            expect(res.body.hierarchies[0].has_cycle).toBe(true);
            expect(res.body.hierarchies[0].tree).toEqual({});
            expect(res.body.hierarchies[0].depth).toBeUndefined();
            expect(res.body.summary.total_cycles).toBe(1);
            expect(res.body.summary.total_trees).toBe(0);
        });

        test('should detect cycle X->Y->Z->X', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['X->Y', 'Y->Z', 'Z->X'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.hierarchies[0].has_cycle).toBe(true);
            expect(res.body.hierarchies[0].root).toBe('X'); // lex smallest
        });

        test('should handle mixed trees and cycles', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ 
                    data: ['A->B', 'A->C', 'B->D', 'X->Y', 'Y->Z', 'Z->X'] 
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.summary.total_trees).toBe(1);
            expect(res.body.summary.total_cycles).toBe(1);
            expect(res.body.hierarchies).toHaveLength(2);
        });
    });

    describe('Invalid Entries', () => {
        test('should reject non-uppercase letters (1->2)', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['1->2'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toContain('1->2');
        });

        test('should reject self-loops (A->A)', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->A'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toContain('A->A');
        });

        test('should reject wrong format (A-B, no arrow)', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A-B', 'A->'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toContain('A-B');
            expect(res.body.invalid_entries).toContain('A->');
        });

        test('should reject multi-character nodes (AB->C)', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['AB->C', 'A->BC'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toContain('AB->C');
            expect(res.body.invalid_entries).toContain('A->BC');
        });

        test('should reject non-string entries', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: [123, 'A->B', true] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toContain('123');
            expect(res.body.invalid_entries).toContain('true');
        });

        test('should reject empty strings', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['', 'A->B'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toContain('');
        });

        test('should trim whitespace before validation', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: [' A->B ', '  C->D  '] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toHaveLength(0);
            expect(res.body.hierarchies).toHaveLength(2);
        });

        test('should reject "hello" (not a node format)', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['hello', 'A->B'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.invalid_entries).toContain('hello');
        });
    });

    describe('Duplicate Edges', () => {
        test('should record duplicate edges', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'A->B'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.duplicate_edges).toContain('A->B');
            expect(res.body.hierarchies).toHaveLength(1);
        });

        test('should record each duplicate only once', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'A->B', 'A->B'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.duplicate_edges).toHaveLength(1);
            expect(res.body.duplicate_edges[0]).toBe('A->B');
        });

        test('should record multiple different duplicates', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'A->B', 'C->D', 'C->D'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.duplicate_edges).toContain('A->B');
            expect(res.body.duplicate_edges).toContain('C->D');
        });
    });

    describe('Multi-parent Rule', () => {
        test('should use first parent when node has multiple parents', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->D', 'B->D'] });

            expect(res.statusCode).toBe(200);
            expect(res.body.hierarchies).toHaveLength(2);
            // A->D kept, B->D silently discarded (not in invalid or duplicate)
        });

        test('should keep first parent in complex scenario', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: ['A->B', 'C->B', 'B->D'] });

            expect(res.statusCode).toBe(200);
            // A is root, B is child of A, C is root, D is child of B
            expect(res.body.hierarchies).toHaveLength(2);
        });
    });

    describe('Complex Example from Spec', () => {
        test('should handle full example with trees, cycles, and errors', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({
                    data: [
                        'A->B', 'A->C', 'B->D', 'C->E', 'E->F',
                        'X->Y', 'Y->Z', 'Z->X',
                        'P->Q', 'Q->R',
                        'G->H', 'G->H', 'G->I',
                        'hello', '1->2', 'A->'
                    ]
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.summary.total_trees).toBe(3);
            expect(res.body.summary.total_cycles).toBe(1);
            expect(res.body.invalid_entries).toContain('hello');
            expect(res.body.invalid_entries).toContain('1->2');
            expect(res.body.invalid_entries).toContain('A->');
            expect(res.body.duplicate_edges).toContain('G->H');
        });
    });

    describe('Summary - Largest Tree Tiebreaker', () => {
        test('should return largest tree by depth', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ 
                    data: [
                        'A->B', 'A->C',  // A is root, depth 2
                        'X->Y', 'Y->Z', 'Z->W' // X is root, depth 4
                    ] 
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.summary.largest_tree_root).toBe('X');
        });

        test('should use lex order as tiebreaker when depths equal', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ 
                    data: [
                        'A->B',  // A is root, depth 2
                        'Z->W'   // Z is root, depth 2
                    ] 
                });

            expect(res.statusCode).toBe(200);
            expect(res.body.summary.largest_tree_root).toBe('A'); // A < Z lexicographically
        });
    });

    describe('Error Handling', () => {
        test('should return 400 if data is not an array', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: 'not an array' });

            expect(res.statusCode).toBe(400);
            expect(res.body.is_success).toBe(false);
        });

        test('should handle empty array', async () => {
            const res = await request(app)
                .post('/bfhl')
                .send({ data: [] });

            expect(res.statusCode).toBe(200);
            expect(res.body.hierarchies).toHaveLength(0);
            expect(res.body.summary.total_trees).toBe(0);
            expect(res.body.summary.total_cycles).toBe(0);
        });
    });

    describe('GET /bfhl (Health Check)', () => {
        test('should return operation_code 1', async () => {
            const res = await request(app).get('/bfhl');

            expect(res.statusCode).toBe(200);
            expect(res.body.operation_code).toBe(1);
        });
    });
});
