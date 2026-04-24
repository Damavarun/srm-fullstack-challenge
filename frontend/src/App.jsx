import { useState } from 'react';
import './index.css';

// Recursively renders the nested tree object as an indented visual
function TreeNode({ label, children, depth = 0 }) {
  const hasChildren = children && Object.keys(children).length > 0;

  return (
    <div className="tree-node" style={{ paddingLeft: depth === 0 ? 0 : '1.5rem' }}>
      <div className="tree-node-label">
        {hasChildren && <span className="tree-branch">┣ </span>}
        {!hasChildren && depth > 0 && <span className="tree-leaf">┗ </span>}
        <span className="tree-node-name">{label}</span>
      </div>
      {hasChildren && (
        <div className="tree-children">
          {Object.entries(children).map(([key, val]) => (
            <TreeNode key={key} label={key} children={val} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

// Renders the full hierarchy tree (tree obj has root as top-level key)
function TreeView({ tree }) {
  const rootKeys = Object.keys(tree);
  if (rootKeys.length === 0) return <p className="muted-text">Empty tree (cycle detected)</p>;

  return (
    <div className="tree-view">
      {rootKeys.map(rootKey => (
        <TreeNode key={rootKey} label={rootKey} children={tree[rootKey]} depth={0} />
      ))}
    </div>
  );
}

function App() {
  const [inputData, setInputData] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('visual'); // 'visual' | 'raw'

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let dataToSubmit = [];
      const trimmed = inputData.trim();

      if (trimmed.startsWith('[')) {
        try {
          dataToSubmit = JSON.parse(trimmed);
        } catch {
          throw new Error('Invalid JSON format. Make sure it\'s a valid JSON array.');
        }
      } else {
        // Comma or newline separated
        dataToSubmit = trimmed.split(/[\n,]+/).map(s => s.trim()).filter(s => s.length > 0);
      }

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${API_URL}/bfhl`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: dataToSubmit })
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'API request failed');
      }

      setResult(resData);
      setActiveTab('visual');
    } catch (err) {
      setError(err.message || 'An unexpected error occurred. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <h1>BFHL Hierarchies</h1>
        <p>Parse node relationships → build directed trees → detect cycles</p>
      </header>

      {/* Input Card */}
      <div className="glass-card">
        <div className="input-section">
          <div className="input-group">
            <label htmlFor="nodes-input">
              Node Relationships
              <span className="label-hint"> (JSON array or comma-separated)</span>
            </label>
            <textarea
              id="nodes-input"
              value={inputData}
              onChange={e => setInputData(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={'Example:\nA->B, A->C, B->D, C->E, X->Y, Y->Z, Z->X\n\nOr JSON:\n["A->B", "A->C", "B->D"]'}
            />
            <p className="hint-text">Tip: Press Ctrl+Enter to submit quickly</p>
          </div>

          <div className="actions-row">
            <button
              id="submit-btn"
              className="btn-primary"
              onClick={handleSubmit}
              disabled={loading || !inputData.trim()}
            >
              {loading ? <div className="loader" /> : '⚡ Process Data'}
            </button>
            <button
              className="btn-secondary"
              onClick={() => { setInputData('A->B, A->C, B->D, C->E, E->F, X->Y, Y->Z, Z->X, P->Q, Q->R, G->H, G->H, G->I, hello, 1->2, A->'); }}
            >
              Load Example
            </button>
          </div>

          {error && (
            <div id="error-box" className="error-message">
              <strong>⚠ Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="results-container">

          {/* Summary Row */}
          <div className="glass-card result-card full-width">
            <h3>📊 Summary</h3>
            <div className="summary-grid">
              <div className="summary-item">
                <div className="summary-value">{result.summary.total_trees}</div>
                <div className="summary-label">Valid Trees</div>
              </div>
              <div className="summary-item">
                <div className="summary-value" style={{ color: result.summary.total_cycles > 0 ? '#f87171' : 'var(--accent-color)' }}>
                  {result.summary.total_cycles}
                </div>
                <div className="summary-label">Cycles</div>
              </div>
              <div className="summary-item">
                <div className="summary-value">{result.summary.largest_tree_root || '—'}</div>
                <div className="summary-label">Deepest Root</div>
              </div>
              <div className="summary-item">
                <div className="summary-value" style={{ color: result.invalid_entries.length > 0 ? '#fbbf24' : 'var(--success)' }}>
                  {result.invalid_entries.length}
                </div>
                <div className="summary-label">Invalid</div>
              </div>
              <div className="summary-item">
                <div className="summary-value" style={{ color: result.duplicate_edges.length > 0 ? '#fbbf24' : 'var(--success)' }}>
                  {result.duplicate_edges.length}
                </div>
                <div className="summary-label">Duplicates</div>
              </div>
            </div>
          </div>

          {/* Tabs for visual/raw */}
          <div className="glass-card result-card full-width">
            <div className="tabs">
              <button className={`tab-btn ${activeTab === 'visual' ? 'active' : ''}`} onClick={() => setActiveTab('visual')}>🌲 Tree View</button>
              <button className={`tab-btn ${activeTab === 'raw' ? 'active' : ''}`} onClick={() => setActiveTab('raw')}>{ } Raw JSON</button>
            </div>

            {activeTab === 'visual' && (
              <div className="hierarchies-grid">
                {result.hierarchies.map((h, i) => (
                  <div key={i} className={`tree-card ${h.has_cycle ? 'cycle-card' : ''}`}>
                    <div className="tree-header">
                      <div className="tree-root">Root: <strong>{h.root}</strong></div>
                      {h.has_cycle
                        ? <span className="badge-cycle">🔄 Cycle</span>
                        : <span className="badge-depth">Depth {h.depth}</span>
                      }
                    </div>
                    <TreeView tree={h.tree} />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'raw' && (
              <div className="json-view">
                <pre>{JSON.stringify(result, null, 2)}</pre>
              </div>
            )}
          </div>

          {/* Invalid + Duplicates */}
          <div className="glass-card result-card">
            <h3>⚠ Invalid Entries <span className="count-badge">{result.invalid_entries.length}</span></h3>
            <div className="badge-list">
              {result.invalid_entries.length === 0
                ? <span className="badge-ok">✓ None</span>
                : result.invalid_entries.map((e, i) => <span key={i} className="badge badge-invalid">{e}</span>)
              }
            </div>
          </div>

          <div className="glass-card result-card">
            <h3>🔁 Duplicate Edges <span className="count-badge">{result.duplicate_edges.length}</span></h3>
            <div className="badge-list">
              {result.duplicate_edges.length === 0
                ? <span className="badge-ok">✓ None</span>
                : result.duplicate_edges.map((e, i) => <span key={i} className="badge badge-dup">{e}</span>)
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
