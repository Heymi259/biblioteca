import { useEffect, useState } from "react";
import { listBooksApi } from "./api/books";
import { listLoansApi, createLoanApi } from "./api/loans";
import { loginApi } from "./api/auth";
const STATUS_OPTIONS = ["ACTIVE", "RETURNED", "OVERDUE", "LOST"];

export default function App() {
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [token, setToken] = useState(localStorage.getItem("accessToken") || "");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  const [form, setForm] = useState({
    book: "",
    reader_name: "",
    loan_date: "",
    due_date: "",
    status: "ACTIVE",
  });
  const [formMsg, setFormMsg] = useState("");

  const loadAll = async () => {
    try {
      setLoading(true);
      setError("");
      const [b, l] = await Promise.all([listBooksApi(), listLoansApi()]);
      setBooks(b);
      setLoans(l);
    } catch {
      setError("No se pudo conectar con el backend. ¿Está corriendo en :8000?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const doLogin = async (e) => {
    e.preventDefault();
    try {
      setAuthMsg("");
      const data = await loginApi(username, password);
      localStorage.setItem("accessToken", data.access);
      setToken(data.access);
      setAuthMsg("Login correcto.");
    } catch {
      setAuthMsg("Login falló. Revisa usuario/contraseña.");
    }
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    setToken("");
  };

  const submitLoan = async (e) => {
    e.preventDefault();
    try {
      setFormMsg("");
      await createLoanApi({
        ...form,
        book: Number(form.book),
      });
      setFormMsg("Préstamo creado correctamente.");
      setForm({ book: "", reader_name: "", loan_date: "", due_date: "", status: "ACTIVE" });
      await loadAll();
    } catch (err) {
      const detail = err?.response?.data ? JSON.stringify(err.response.data) : "Error desconocido";
      setFormMsg(`No se pudo crear el préstamo: ${detail}`);
    }
  };

  return (
    <div className="container">
      <h1>Sistema Básico de Gestión de Biblioteca</h1>

      {!token && (
        <section className="card">
          <h2>Login (requerido para crear préstamos)</h2>
          <form onSubmit={doLogin} className="row">
            <input placeholder="usuario" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit">Ingresar</button>
          </form>
          {authMsg && <p className="msg">{authMsg}</p>}
        </section>
      )}

      {token && (
        <section className="card">
          <p>Sesión activa. <button onClick={logout}>Cerrar sesión</button></p>
        </section>
      )}

      {loading && <p>Cargando...</p>}
      {error && <p className="error">{error}</p>}

      <section className="card">
        <h2>Libros (Books)</h2>
        <table>
          <thead>
            <tr><th>ID</th><th>ISBN</th><th>Título</th><th>Autor</th><th>Estado</th></tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td><td>{b.isbn}</td><td>{b.title}</td>
                <td>{b.author}</td><td>{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Préstamos (Loans)</h2>
        <table>
          <thead>
            <tr><th>ID</th><th>Lector</th><th>Libro</th><th>Estado</th><th>Vence</th></tr>
          </thead>
          <tbody>
            {loans.map((l) => (
              <tr key={l.id}>
                <td>{l.id}</td><td>{l.reader_name}</td><td>{l.book_title ?? l.book}</td>
                <td>{l.status}</td><td>{l.due_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {token && (
        <section className="card">
          <h2>Registrar nuevo préstamo</h2>
          <form onSubmit={submitLoan} className="form-grid">
            <select value={form.book} onChange={(e) => setForm({ ...form, book: e.target.value })} required>
              <option value="">-- libro --</option>
              {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
            </select>
            <input placeholder="Nombre del lector" value={form.reader_name}
              onChange={(e) => setForm({ ...form, reader_name: e.target.value })} required />
            <input type="datetime-local" value={form.loan_date}
              onChange={(e) => setForm({ ...form, loan_date: e.target.value })} required />
            <input type="datetime-local" value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="submit">Crear préstamo</button>
          </form>
          {formMsg && <p className="msg">{formMsg}</p>}
        </section>
      )}
    </div>
  );
}