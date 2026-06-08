import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import axios from 'axios';

const API_URL = 'https://handsome-acceptance-production-e89c.up.railway.app/api';
const WS_URL = 'https://handsome-acceptance-production-e89c.up.railway.app/ws';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ============== WEBSOCKET HOOK ==============
function useWebSocket() {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);

  const connect = useCallback((onConnectCallback) => {
    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      onConnect: () => {
        setConnected(true);
        onConnectCallback?.(client);
      },
      onDisconnect: () => setConnected(false),
      reconnectDelay: 5000,
    });
    client.activate();
    clientRef.current = client;
  }, []);

  const disconnect = useCallback(() => {
    clientRef.current?.deactivate();
  }, []);

  const publish = useCallback((destination, body) => {
    if (!clientRef.current?.connected) return false;
    clientRef.current.publish({ destination, body: JSON.stringify(body) });
    return true;
  }, []);

  return { connect, disconnect, publish, connected, clientRef };
}

// ============== STYLES ==============
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@400;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0f0f0f;
    --surface: #1a1a1a;
    --surface2: #242424;
    --border: #2e2e2e;
    --accent: #c8f04a;
    --accent-dim: rgba(200,240,74,0.12);
    --text: #f0f0f0;
    --text-muted: #666;
    --danger: #ff4d4d;
    --high: #ff6b6b;
    --medium: #ffd93d;
    --low: #6bcb77;
    --radius: 6px;
    --font-display: 'Syne', sans-serif;
    --font-mono: 'DM Mono', monospace;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-mono); }

  input, textarea, select {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text);
    font-family: var(--font-mono);
    font-size: 13px;
    padding: 10px 12px;
    width: 100%;
    outline: none;
    transition: border-color 0.2s;
  }
  input:focus, textarea:focus, select:focus { border-color: var(--accent); }
  select option { background: var(--surface2); }

  button {
    cursor: pointer;
    font-family: var(--font-display);
    font-weight: 700;
    border: none;
    border-radius: var(--radius);
    transition: all 0.15s;
  }

  .btn-primary {
    background: var(--accent);
    color: #0f0f0f;
    padding: 10px 20px;
    font-size: 13px;
  }
  .btn-primary:hover { filter: brightness(1.1); }

  .btn-ghost {
    background: transparent;
    color: var(--text-muted);
    padding: 10px 20px;
    font-size: 13px;
    border: 1px solid var(--border);
  }
  .btn-ghost:hover { border-color: var(--text-muted); color: var(--text); }

  .btn-danger {
    background: transparent;
    color: var(--danger);
    padding: 6px 12px;
    font-size: 11px;
    border: 1px solid var(--danger);
  }
  .btn-danger:hover { background: var(--danger); color: #fff; }

  /* AUTH */
  .auth-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background:
      radial-gradient(ellipse 60% 40% at 70% 20%, rgba(200,240,74,0.06) 0%, transparent 60%),
      var(--bg);
  }
  .auth-card {
    width: 380px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 40px;
  }
  .auth-card h1 {
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 28px;
    letter-spacing: -0.5px;
  }
  .auth-card h1 span { color: var(--accent); }
  .auth-form { display: flex; flex-direction: column; gap: 12px; }
  .auth-form button { margin-top: 4px; }
  .auth-toggle {
    margin-top: 20px;
    font-size: 12px;
    color: var(--text-muted);
    text-align: center;
  }
  .auth-toggle span { color: var(--accent); cursor: pointer; }
  .error-box {
    background: rgba(255,77,77,0.1);
    border: 1px solid rgba(255,77,77,0.3);
    border-radius: var(--radius);
    padding: 10px 12px;
    font-size: 12px;
    color: var(--danger);
  }

  /* PROJECTS */
  .projects-wrap { min-height: 100vh; padding: 40px; max-width: 1100px; margin: 0 auto; }
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 40px;
  }
  .top-bar h1 { font-family: var(--font-display); font-size: 32px; font-weight: 800; }
  .top-bar h1 span { color: var(--accent); }
  .top-actions { display: flex; gap: 10px; align-items: center; }

  .projects-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 16px;
    margin-top: 24px;
  }
  .project-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 24px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .project-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: var(--accent);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.2s;
  }
  .project-card:hover { border-color: var(--accent); transform: translateY(-2px); }
  .project-card:hover::before { transform: scaleX(1); }
  .project-card h3 { font-family: var(--font-display); font-size: 16px; font-weight: 700; margin-bottom: 8px; }
  .project-card p { font-size: 11px; color: var(--text-muted); }
  .empty-state { color: var(--text-muted); font-size: 13px; padding: 40px 0; }

  /* BOARD */
  .board-wrap { min-height: 100vh; display: flex; flex-direction: column; }
  .board-header {
    padding: 20px 32px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 20px;
    background: var(--surface);
  }
  .board-header h1 { font-family: var(--font-display); font-size: 22px; font-weight: 800; }
  .back-btn {
    background: transparent;
    color: var(--text-muted);
    font-size: 12px;
    padding: 6px 12px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .back-btn:hover { color: var(--text); border-color: var(--text-muted); }
  .ws-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    margin-left: auto;
  }
  .ws-dot.on { background: var(--accent); box-shadow: 0 0 6px var(--accent); }
  .ws-dot.off { background: var(--text-muted); }

  .board-toolbar { padding: 16px 32px; }
  .board-columns {
    flex: 1;
    display: flex;
    gap: 16px;
    padding: 16px 32px 32px;
    overflow-x: auto;
    align-items: flex-start;
  }

  .column {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    width: 280px;
    flex-shrink: 0;
  }
  .column-header {
    padding: 14px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .column-header h3 { font-family: var(--font-display); font-size: 13px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; }
  .col-count {
    background: var(--surface2);
    border-radius: 20px;
    padding: 2px 8px;
    font-size: 11px;
    color: var(--text-muted);
  }
  .column-tasks { padding: 12px; display: flex; flex-direction: column; gap: 8px; min-height: 60px; }

  .task-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 14px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .task-card:hover { border-color: #444; transform: translateY(-1px); }
  .task-card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px; }
  .task-card h4 { font-family: var(--font-display); font-size: 13px; font-weight: 600; line-height: 1.3; }
  .priority-badge {
    font-size: 9px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 20px;
    flex-shrink: 0;
    letter-spacing: 0.5px;
  }
  .p-HIGH { background: rgba(255,107,107,0.15); color: var(--high); border: 1px solid rgba(255,107,107,0.3); }
  .p-MEDIUM { background: rgba(255,217,61,0.15); color: var(--medium); border: 1px solid rgba(255,217,61,0.3); }
  .p-LOW { background: rgba(107,203,119,0.15); color: var(--low); border: 1px solid rgba(107,203,119,0.3); }
  .task-desc { font-size: 11px; color: var(--text-muted); line-height: 1.5; margin-bottom: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .task-footer { display: flex; justify-content: flex-end; }

  /* MODAL */
  .overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.7);
    display: flex; align-items: center; justify-content: center;
    z-index: 100;
    backdrop-filter: blur(4px);
  }
  .modal {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 32px;
    width: 440px;
    max-height: 85vh;
    overflow-y: auto;
  }
  .modal-lg { width: 560px; }
  .modal h2 { font-family: var(--font-display); font-size: 20px; font-weight: 800; margin-bottom: 20px; }
  .modal-form { display: flex; flex-direction: column; gap: 12px; }
  .modal-actions { display: flex; gap: 10px; margin-top: 8px; }
  .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
  .modal-header h2 { margin-bottom: 0; }
  .close-btn { background: transparent; color: var(--text-muted); font-size: 18px; padding: 4px 8px; border: none; }
  .close-btn:hover { color: var(--text); }

  label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px; }
  .field { display: flex; flex-direction: column; gap: 4px; }

  /* COMMENTS */
  .comments-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; max-height: 200px; overflow-y: auto; }
  .comment-item {
    background: var(--surface2);
    border-radius: var(--radius);
    padding: 10px 12px;
  }
  .comment-item p { font-size: 12px; line-height: 1.5; }
  .comment-item small { font-size: 10px; color: var(--text-muted); margin-top: 4px; display: block; }
  .comment-form { display: flex; gap: 8px; }
  .comment-form input { flex: 1; }
  .comment-form button { flex-shrink: 0; padding: 10px 16px; background: var(--accent-dim); color: var(--accent); border: 1px solid rgba(200,240,74,0.3); border-radius: var(--radius); font-family: var(--font-mono); font-size: 12px; }
  .comment-form button:hover { background: var(--accent); color: #0f0f0f; }

  .ws-badge {
    font-size: 10px;
    padding: 3px 8px;
    border-radius: 20px;
    background: var(--accent-dim);
    color: var(--accent);
    border: 1px solid rgba(200,240,74,0.2);
  }

  .loading { padding: 60px; text-align: center; color: var(--text-muted); font-size: 13px; }
  .column-tasks.drag-over {
    background: var(--accent-dim);
    border: 1px dashed rgba(200,240,74,0.4);
    border-radius: var(--radius);
}
.task-card.dragging {
    opacity: 0.4;
    transform: scale(0.98);
    border-color: var(--accent);
}
.drop-placeholder {
    text-align: center;
    padding: 16px;
    font-size: 11px;
    color: var(--accent);
    border: 1px dashed rgba(200,240,74,0.4);
    border-radius: var(--radius);
}
`;

// ============== LOGIN PAGE ==============
function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const data = isRegister ? { email, password, name } : { email, password };
      const res = await api.post(endpoint, data);
      // backend zwraca: { accessToken, refreshToken, customer }
      localStorage.setItem('token', res.data.accessToken);
      localStorage.setItem('userId', res.data.customer._id);
      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Wystąpił błąd');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>task<span>.</span>flow</h1>
        {error && <div className="error-box">{error}</div>}
        <div className="auth-form">
          {isRegister && (
            <input placeholder="Imię" value={name} onChange={e => setName(e.target.value)} />
          )}
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Hasło" value={password} onChange={e => setPassword(e.target.value)} />
          <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Ładowanie...' : isRegister ? 'Zarejestruj się' : 'Zaloguj się'}
          </button>
        </div>
        <p className="auth-toggle">
          {isRegister ? 'Masz już konto? ' : 'Nie masz konta? '}
          <span onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Zaloguj się' : 'Zarejestruj się'}
          </span>
        </p>
      </div>
    </div>
  );
}

// ============== PROJECTS PAGE ==============
function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      // GET /api/projects — backend filtruje po zalogowanym userze (@AuthenticationPrincipal)
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      // POST /api/projects — backend sam pobiera userId z tokena
      const res = await api.post('/projects', { name: newName });
      setProjects(p => [...p, res.data]);
      setNewName('');
      setShowModal(false);
    } catch (err) { console.error(err); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  if (loading) return <div className="loading">Ładowanie...</div>;

  return (
    <div className="projects-wrap">
      <div className="top-bar">
        <h1>task<span style={{color:'var(--accent)'}}>.</span>flow</h1>
        <div className="top-actions">
          <button className="btn-primary" onClick={() => setShowModal(true)}>+ Nowy projekt</button>
          <button className="btn-ghost" onClick={handleLogout}>Wyloguj</button>
        </div>
      </div>

      {showModal && (
        <div className="overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nowy projekt</h2>
            <div className="modal-form">
              <input placeholder="Nazwa projektu" value={newName}
                onChange={e => setNewName(e.target.value)} autoFocus />
              <div className="modal-actions">
                <button className="btn-primary" onClick={handleCreate}>Utwórz</button>
                <button className="btn-ghost" onClick={() => setShowModal(false)}>Anuluj</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="projects-grid">
        {projects.length === 0
          ? <p className="empty-state">Brak projektów. Utwórz pierwszy!</p>
          : projects.map(p => (
            <div key={p._id} className="project-card" onClick={() => navigate(`/projects/${p._id}`)}>
              <h3>{p.name}</h3>
              <p>Otwórz tablicę →</p>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ============== BOARD PAGE ==============
function BoardPage() {
  const { id: projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [columns, setColumns] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
 const { connect, disconnect, publish, connected, clientRef } = useWebSocket();
 const [draggingTask, setDraggingTask] = useState(null);

  useEffect(() => {
  fetchData();

  connect((client) => {
    // istniejąca subskrypcja dla nowych tasków
    client.subscribe('/topic/projects', (message) => {
        const task = JSON.parse(message.body);
        if (task.projectId === projectId) {
            setTasks(prev => {
                const exists = prev.find(t => t._id === task._id);
                if (exists) {
                    // to update — zamień
                    return prev.map(t => t._id === task._id ? task : t);
                }
                // to nowy task
                return [...prev, task];
            });
        }
    });
    client.subscribe('/topic/projects/move', (message) => {
    const updatedTask = JSON.parse(message.body);
    setTasks(prev => prev.map(t =>
        t._id === updatedTask._id ? updatedTask : t
    ));
});

    // nowa subskrypcja dla delete
    client.subscribe('/topic/projects/delete', (message) => {
        const deletedId = message.body; // ← bez JSON.parse()
        setTasks(prev => prev.filter(t => t._id !== deletedId));
    });
});

  return () => disconnect();
}, [projectId]);

  const fetchData = async () => {
    try {
      // GET /api/projects/{id}
      const projRes = await api.get(`/projects/${projectId}`);
      console.log('COLUMNS RAW:', projRes.data.columns);
      setProject(projRes.data);
      const cols = (projRes.data.columns || []).map(col => ({
        _id: col._id, 
        name: col.name,
        order: col.order
      }));
      setColumns(cols);

      // GET /api/projects/{projectId}/tasks
      const tasksRes = await api.get(`/projects/${projectId}/tasks`);
      console.log('TASKS:', tasksRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Tworzenie taska przez WebSocket → @MessageMapping("taskManagement.createTask") → @SendTo("/topic/projects")
  const handleCreateTask = async (taskData) => {
  const payload = { ...taskData, projectId };

  const sent = publish('/app/taskManagement.createTask', payload);

  if (!sent) {
    try {
      // fallback — REST → POST /api/tasks
      const res = await api.post('/tasks', payload);
      setTasks(prev => [...prev, res.data]);
    } catch (err) {
      console.error('Błąd tworzenia taska:', err);
    }
  }

  setShowTaskModal(false);
};

 const handleUpdateTask = (taskId, updates) => {
    const sent = publish('/app/taskManagement.updateTask', updates);
    if (!sent) {
        // fallback REST
        api.put(`/tasks/${taskId}`, updates).then(() => fetchData());
    }
};

const handleDeleteTask = (taskId) => {
    const sent = publish('/app/taskManagement.deleteTask', { taskId: taskId });
    if (!sent) {
        api.delete(`/tasks/${taskId}`).then(() =>
            setTasks(prev => prev.filter(t => t._id !== taskId))
        );
    }
};
const handleMoveTask = async (task, targetColumn) => {
    if (task.columnId === targetColumn._id) return;

    // optimistic update
    setTasks(prev => prev.map(t =>
        t._id === task._id ? { ...t, columnId: targetColumn._id } : t
    ));

    const sent = publish('/app/taskManagement.moveTask', {
        taskId: task._id,
        columnId: targetColumn._id
    });

    if (!sent) {
        // fallback REST
        try {
            await api.put(`/tasks/${task._id}/move`, targetColumn);
        } catch (err) {
            console.error(err);
            fetchData(); // rollback
        }
    }
};

  if (loading) return <div className="loading">Ładowanie...</div>;

  return (
    <div className="board-wrap">
      <div className="board-header">
        <button className="back-btn" onClick={() => navigate('/projects')}>← Projekty</button>
        <h1>{project?.name}</h1>
        <div className={`ws-dot ${connected ? 'on' : 'off'}`} title={connected ? 'WebSocket połączony' : 'Rozłączony'} />
        {connected && <span className="ws-badge">live</span>}
      </div>

      <div className="board-toolbar">
        <button className="btn-primary" onClick={() => setShowTaskModal(true)}>+ Dodaj zadanie</button>
      </div>

      <div className="board-columns">
        {columns.map(col => (
    <KanbanColumn
        key={col._id}
        column={col}
        tasks={tasks.filter(t => t.columnId === col._id)}
        draggingTask={draggingTask}
        onDragStart={setDraggingTask}
        onDrop={handleMoveTask}
        onTaskClick={setSelectedTask}
        onTaskDelete={handleDeleteTask}
    />
))}
      </div>

      {showTaskModal && (
        <TaskModal columns={columns} onClose={() => setShowTaskModal(false)} onSubmit={handleCreateTask} />
      )}

      {selectedTask && (
        <TaskDetailModal
  task={selectedTask}
  columns={columns}
  onClose={() => setSelectedTask(null)}
  onUpdate={handleUpdateTask}
  connected={connected}
  publish={publish}
  clientRef={clientRef}
/>
      )}
    </div>
  );
}

function KanbanColumn({ column, tasks, draggingTask, onDragStart, onDrop, onTaskClick, onTaskDelete }) {
    const [isDragOver, setIsDragOver] = useState(false);

    return (
        <div className="column">
            <div className="column-header">
                <h3>{column.name}</h3>
                <span className="col-count">{tasks.length}</span>
            </div>
            <div
                className={`column-tasks ${isDragOver ? 'drag-over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragOver(false); if (draggingTask) { onDrop(draggingTask, column); onDragStart(null); } }}
            >
                {tasks.map(task => (
                    <div
                        key={task._id}
                        className={`task-card ${draggingTask?._id === task._id ? 'dragging' : ''}`}
                        draggable
                        onDragStart={() => onDragStart(task)}
                        onDragEnd={() => onDragStart(null)}
                        onClick={() => onTaskClick(task)}
                    >
                        <div className="task-card-top">
                            <h4>{task.title}</h4>
                            <span className={`priority-badge p-${task.priority}`}>{task.priority}</span>
                        </div>
                        {task.description && <p className="task-desc">{task.description}</p>}
                        <div className="task-footer">
                            <button className="btn-danger" onClick={e => { e.stopPropagation(); onTaskDelete(task._id); }}>
                                Usuń
                            </button>
                        </div>
                    </div>
                ))}
                {tasks.length === 0 && isDragOver && (
                    <div className="drop-placeholder">Upuść tutaj</div>
                )}
            </div>
        </div>
    );
}

// ============== TASK MODAL ==============
function TaskModal({ columns, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
const [columnId, setColumnId] = useState(columns[0]?._id || '');

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Nowe zadanie</h2>
        <div className="modal-form">
          <div className="field">
            <label>Tytuł</label>
            <input placeholder="Tytuł zadania" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
          </div>
          <div className="field">
            <label>Opis</label>
            <textarea placeholder="Opis..." value={description} onChange={e => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="field">
            <label>Priorytet</label>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>
          <div className="field">
            <label>Kolumna</label>
            <select value={columnId} onChange={e => setColumnId(e.target.value)}>
              {columns.map(c => (
  <option key={c._id} value={c._id}>
    {c.name}
  </option>
))}
            </select>
          </div>
          <div className="modal-actions">
            {/* wysyła przez WebSocket — publish do /app/taskManagement.createTask */}
            <button className="btn-primary" onClick={() => onSubmit({ title, description, priority, columnId })}>
              Utwórz (WS)
            </button>
            <button className="btn-ghost" onClick={onClose}>Anuluj</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============== TASK DETAIL MODAL ==============
function TaskDetailModal({
  task,
  columns,
  onClose,
  onUpdate,
  connected,
  publish,
  clientRef
}) {
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority || 'MEDIUM');
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const subRef = useRef(null);

 useEffect(() => {
  setComments([]); // 🔥 czyści stare dane
  fetchComments();
}, [task._id]);

  // Subskrybuj komentarze do tego konkretnego taska → /topic/comments/{taskId}
 useEffect(() => {
  if (!connected || !clientRef.current || !task?._id) return;

  setComments([]); // 🔥 ważne

  const subscription = clientRef.current.subscribe(
    `/topic/comments/${task._id}`,
    (message) => {
      const comment = JSON.parse(message.body);

      setComments(prev => {
        if (prev.some(c => c._id === comment._id)) return prev;
        return [...prev, comment];
      });
    }
  );

  return () => {
    subscription.unsubscribe();
  };
}, [connected, task?._id]);

  const fetchComments = async () => {
    try {
      // GET /api/tasks/{taskId}/comments
      const res = await api.get(`/tasks/${task._id}/comments`);
      console.log('COMMENTS:', res.data);
      setComments(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAddComment = (e) => {
  console.log("CLICKED");

  if (e) e.preventDefault();
  console.log("TASK OBJECT:", task);        // ← dodaj to
  console.log("TASK._ID:", task._id);  

  console.log("CONNECTED:", connected);
  console.log("CLIENT REF:", clientRef.current);

  if (!newComment.trim()) return;

  const sent = publish('/app/taskManagement.addComment', {
    content: newComment,
    taskId: task._id
  });

  // console.log("SENT:", sent);

  if (sent) {
    setNewComment('');
  }
};
  const handleSave = () => {
    // PUT /api/tasks/{id}
    onUpdate(task._id, { ...task, description, priority });
    onClose();
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task.title}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-form">
          <div className="field">
            <label>Opis</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} />
          </div>
          <div className="field">
            <label>Priorytet</label>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>
          <div className="field">
            <label>Komentarze</label>
            <div className="comments-list">
              {comments.map((c) => (
  c._id ? (
    <div key={c._id} className="comment-item">
                  <p>{c.content}</p>
      <small>{new Date(c.createdAt).toLocaleString('pl-PL')}</small>
    </div>
  ) : null
))}
              {comments.length === 0 && <p style={{fontSize:11,color:'var(--text-muted)'}}>Brak komentarzy</p>}
            </div>
            <div className="comment-form">
              <input placeholder="Dodaj komentarz..." value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddComment(e)} />
              <button onClick={handleAddComment}>Dodaj</button>
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn-primary" onClick={handleSave}>Zapisz</button>
            <button className="btn-ghost" onClick={onClose}>Anuluj</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============== ROUTING ==============
function AppRoutes() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) navigate('/login');
  }, [navigate]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/projects/:id" element={<BoardPage />} />
      <Route path="*" element={<ProjectsPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <style>{styles}</style>
      <AppRoutes />
    </BrowserRouter>
  );
}
