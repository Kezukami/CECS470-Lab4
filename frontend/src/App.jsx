import { useEffect, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/users';

function UserForm({ selectedUser, onSaved, onCancel }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(selectedUser?.name || '');
    setEmail(selectedUser?.email || '');
    setError('');
  }, [selectedUser]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const editing = Boolean(selectedUser);

    try {
      const response = await fetch(
        editing ? `${API_URL}/${selectedUser._id}` : API_URL,
        {
          method: editing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to save user.');

      await onSaved(data);
      if (!editing) {
        setName('');
        setEmail('');
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel">
      <h2>{selectedUser ? 'Update User' : 'Add User'}</h2>

      <form onSubmit={handleSubmit} className="user-form">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <div className="button-row">
          <button type="submit">
            {selectedUser ? 'Save Changes' : 'Add User'}
          </button>
          {selectedUser && (
            <button type="button" className="secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>

        {error && <p className="error">{error}</p>}
      </form>
    </section>
  );
}

function UserList({ users, onRead, onEdit, onDelete }) {
  return (
    <section className="panel">
      <h2>Users</h2>

      {users.length === 0 ? (
        <p>No users to display. Click “Display All Records” to load users.</p>
      ) : (
        <ul className="user-list">
          {users.map((user) => (
            <li key={user._id}>
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>

              <div className="button-row">
                <button className="secondary" onClick={() => onRead(user._id)}>
                  Read
                </button>
                <button className="secondary" onClick={() => onEdit(user)}>
                  Edit
                </button>
                <button className="danger" onClick={() => onDelete(user._id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function App() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewedUser, setViewedUser] = useState(null);
  const [message, setMessage] = useState('');

  async function displayAllUsers() {
    setMessage('');

    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load users.');

      setUsers(data);
      setViewedUser(null);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleSaved(user) {
    setSelectedUser(null);
    setViewedUser(user);
    setMessage('User saved.');
    await displayAllUsers();
    setViewedUser(user);
    setMessage('User saved.');
  }

  async function readUser(id) {
    setMessage('');

    try {
      const response = await fetch(`${API_URL}/${id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to read user.');

      setViewedUser(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteUser(id) {
    if (!window.confirm('Delete this user?')) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to delete user.');

      setUsers((currentUsers) => currentUsers.filter((user) => user._id !== id));
      if (viewedUser?._id === id) setViewedUser(null);
      if (selectedUser?._id === id) setSelectedUser(null);
      setMessage('User deleted.');
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="app">
      <header>
        <p className="eyebrow">CECS 470 · Lab 4</p>
        <h1>User Records</h1>
        <p>Add, read, update, and delete user records.</p>
      </header>

      <button onClick={displayAllUsers}>Display All Records</button>

      {message && <p className="notice">{message}</p>}

      <div className="columns">
        <UserForm
          selectedUser={selectedUser}
          onSaved={handleSaved}
          onCancel={() => setSelectedUser(null)}
        />

        <div>
          {viewedUser && (
            <section className="panel">
              <h2>Record Details</h2>
              <p><strong>Name:</strong> {viewedUser.name}</p>
              <p><strong>Email:</strong> {viewedUser.email}</p>
              <button className="secondary" onClick={() => setViewedUser(null)}>
                Close
              </button>
            </section>
          )}

          <UserList
            users={users}
            onRead={readUser}
            onEdit={setSelectedUser}
            onDelete={deleteUser}
          />
        </div>
      </div>
    </main>
  );
}

export default App;