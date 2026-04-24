const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// POST /bfhl
app.post('/bfhl', (req, res) => {
    try {
        const { data } = req.body;

        if (!Array.isArray(data)) {
            return res.status(400).json({ is_success: false, message: 'data must be an array' });
        }

        const invalid_entries = [];
        const seen_edges = new Set();          // to detect duplicates
        const duplicate_edges_set = new Set(); // store each duplicate only once
        const parent_map = {};                 // child -> first parent
        const children_map = {};              // parent -> [children]
        const all_nodes = new Set();

        const VALID_PATTERN = /^([A-Z])->([A-Z])$/;

        data.forEach(raw => {
            // Must be a string
            if (typeof raw !== 'string') {
                invalid_entries.push(String(raw));
                return;
            }

            // Trim whitespace first (per spec: " A->B " -> validate after trim)
            const entry = raw.trim();

            // Empty string after trim
            if (entry === '') {
                invalid_entries.push(raw);
                return;
            }

            // Validate format
            if (!VALID_PATTERN.test(entry)) {
                invalid_entries.push(entry);
                return;
            }

            const u = entry[0]; // parent
            const v = entry[3]; // child  (format is X->Y, so index 3 is Y)

            // Self-loop is invalid
            if (u === v) {
                invalid_entries.push(entry);
                return;
            }

            // Duplicate edge check
            if (seen_edges.has(entry)) {
                // Only add to duplicate_edges once
                duplicate_edges_set.add(entry);
                return;
            }
            seen_edges.add(entry);

            // Add nodes to tracking (even if edge will be discarded)
            all_nodes.add(u);
            all_nodes.add(v);

            // Multi-parent rule: if child already has a parent, discard this edge silently
            if (parent_map[v] !== undefined) {
                return;
            }

            // Register the edge
            parent_map[v] = u;
            if (!children_map[u]) children_map[u] = [];
            children_map[u].push(v);
        });

        // ---- Build hierarchies ----

        // Find root nodes: nodes that are never a child
        const roots = [...all_nodes].filter(n => parent_map[n] === undefined);

        // Track which nodes we've placed into a hierarchy
        const placed = new Set();

        // Recursively build tree object starting from a node
        // Returns { <node>: { ...children... } }
        function buildSubtree(node) {
            placed.add(node);
            const subtree = {};
            if (children_map[node]) {
                children_map[node].forEach(child => {
                    Object.assign(subtree, buildSubtree(child));
                });
            }
            return { [node]: subtree };
        }

        // Depth = number of nodes on longest root-to-leaf path
        function calcDepth(node) {
            if (!children_map[node] || children_map[node].length === 0) return 1;
            return 1 + Math.max(...children_map[node].map(calcDepth));
        }

        const hierarchies = [];
        let total_trees = 0;
        let total_cycles = 0;

        // Process proper-rooted trees first
        roots.sort(); // stable order
        roots.forEach(root => {
            const tree = buildSubtree(root);
            const depth = calcDepth(root);
            total_trees++;
            hierarchies.push({ root, tree, depth });
        });

        // Remaining nodes that were not placed belong to cyclic groups
        const unplaced = [...all_nodes].filter(n => !placed.has(n));

        // Group unplaced nodes into connected components (treating edges as undirected)
        const adjUndirected = {};
        const addAdj = (a, b) => {
            if (!adjUndirected[a]) adjUndirected[a] = [];
            adjUndirected[a].push(b);
        };

        unplaced.forEach(node => {
            if (children_map[node]) {
                children_map[node].forEach(child => {
                    addAdj(node, child);
                    addAdj(child, node);
                });
            }
            if (parent_map[node]) {
                addAdj(node, parent_map[node]);
                addAdj(parent_map[node], node);
            }
        });

        const visitedCycle = new Set();

        unplaced.forEach(startNode => {
            if (visitedCycle.has(startNode)) return;

            // BFS to find full component
            const component = [];
            const queue = [startNode];
            visitedCycle.add(startNode);

            while (queue.length > 0) {
                const curr = queue.shift();
                component.push(curr);
                const neighbours = adjUndirected[curr] || [];
                neighbours.forEach(nb => {
                    if (!visitedCycle.has(nb) && !placed.has(nb)) {
                        visitedCycle.add(nb);
                        queue.push(nb);
                    }
                });
            }

            total_cycles++;
            // Use lexicographically smallest node as root for display
            const cycleRoot = component.sort()[0];
            hierarchies.push({
                root: cycleRoot,
                tree: {},
                has_cycle: true
            });
        });

        // ---- Summary ----
        let largest_tree_root = null;
        let max_depth = -1;

        hierarchies.forEach(h => {
            if (!h.has_cycle) {
                if (h.depth > max_depth) {
                    max_depth = h.depth;
                    largest_tree_root = h.root;
                } else if (h.depth === max_depth) {
                    // Tiebreaker: lexicographically smaller root
                    if (h.root < largest_tree_root) {
                        largest_tree_root = h.root;
                    }
                }
            }
        });

        const response = {
            user_id: "damavarun",
            email_id: "vd5777@srmist.edu.in",
            college_roll_number: "RA2311003011322",
            hierarchies,
            invalid_entries,
            duplicate_edges: [...duplicate_edges_set],
            summary: {
                total_trees,
                total_cycles,
                largest_tree_root
            }
        };

        return res.json(response);

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /bfhl — health check
app.get('/bfhl', (req, res) => {
    res.status(200).json({ operation_code: 1 });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;
