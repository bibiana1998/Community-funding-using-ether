from flask import Flask, render_template, request, redirect, session, jsonify
import sqlite3

app = Flask(__name__)
app.secret_key = "secret123"

# DB CONNECTION
def get_db():
    conn = sqlite3.connect("db.sqlite3")
    conn.row_factory = sqlite3.Row
    return conn

# INIT DB
def init_db():
    conn = get_db()

    conn.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )''')

    conn.execute('''CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY,
        name TEXT,
        description TEXT,
        goal TEXT,
        creator TEXT
    )''')

    conn.commit()
    conn.close()

# HOME → REDIRECT LOGIC
@app.route('/')
def home():
    return render_template("home.html")
    
# REGISTER
@app.route('/register', methods=['GET','POST'])
def register():
    if request.method == 'POST':
        u = request.form['username']
        p = request.form['password']

        try:
            conn = get_db()
            conn.execute(
                "INSERT INTO users (username,password) VALUES (?,?)",
                (u,p)
            )
            conn.commit()
            conn.close()

            return redirect('/login')

        except:
            return "Username already exists"

    return render_template("register.html")

# LOGIN
@app.route('/login', methods=['GET','POST'])
def login():
    if request.method == 'POST':
        u = request.form['username']
        p = request.form['password']

        conn = get_db()
        user = conn.execute(
            "SELECT * FROM users WHERE username=? AND password=?",
            (u,p)
        ).fetchone()
        conn.close()

        if user:
            session['user'] = u
            return redirect('/dashboard')
        else:
            return "Invalid username or password"

    return render_template("login.html")

# DASHBOARD (PROTECTED)
@app.route('/dashboard')
def dashboard():
    if 'user' not in session:
        return redirect('/login')

    return render_template("dashboard.html", user=session['user'])

# SAVE PROJECT 
@app.route('/save_project', methods=['POST'])
def save_project():
    if 'user' not in session:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    conn = get_db()

    # Check if project with same id or name exists
    existing = conn.execute(
        "SELECT * FROM projects WHERE id=? OR name=?",
        (data['id'], data['name'])
    ).fetchone()

    if existing:
        conn.close()
        return jsonify({"error": "Project with same ID or name already exists"}), 400

    conn.execute(
        "INSERT INTO projects (id, name, description, goal, creator) VALUES (?,?,?,?,?)",
        (data['id'], data['name'], data['description'], data['goal'], data['creator'])
    )
    conn.commit()
    conn.close()

    return {"status": "saved"}

# GET PROJECTS 
@app.route('/get_projects')
def get_projects():
    if 'user' not in session:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    rows = conn.execute("SELECT * FROM projects").fetchall()
    conn.close()

    projects = []
    for r in rows:
        projects.append({
            "id": r["id"],
            "name": r["name"],
            "description": r["description"],
            "goal": r["goal"],
            "creator": r["creator"]
        })

    return {"projects": projects}
# LOGOUT
@app.route('/logout')
def logout():
    session.clear()
    return redirect('/login')
# RUN
if __name__ == '__main__':
    init_db()
    app.run(debug=True)