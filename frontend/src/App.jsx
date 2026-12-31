import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-app-50v5.onrender.com/api";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");

            await fetchStudents(receivedToken);

        } catch (error) {
            alert(
                error.response?.data?.message || "Login failed"
            );
        }
    };

    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
        }
    };

    const addStudent = async (e) => {
        e.preventDefault();

        try {
            if (editingId !== null) {

                await axios.put(
                    `${API}/students/${editingId}`,
                    { name, course },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                alert("Student updated successfully!");

            } else {

                await axios.post(
                    `${API}/students`,
                    { name, course },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                alert("Student added successfully!");
            }

            setName("");
            setCourse("");
            setEditingId(null);

            await fetchStudents();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to save student"
            );
        }
    };

    const editStudent = (student) => {
        setEditingId(student.id);
        setName(student.name);
        setCourse(student.course);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setName("");
        setCourse("");
    };

    const deleteStudent = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchStudents();
            alert("Student deleted successfully!");

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Delete failed"
            );
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setMessage("Logged out successfully");
        cancelEdit();
    };

    return (
        <div className="container">

            <h1>Secure Student Management</h1>

            <p className="message">{message}</p>

            {!token ? (

                <form onSubmit={handleLogin} className="login">

                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>

                </form>

            ) : (

                <div>

                    <h2>Student Dashboard</h2>

                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>Logout</button>

                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    <form onSubmit={addStudent} className="add-form">

                        <h3>
                            {editingId !== null
                                ? "Edit Student"
                                : "Add New Student"}
                        </h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">
                            {editingId !== null
                                ? "Update Student"
                                : "Add Student"}
                        </button>

                        {editingId !== null && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                            >
                                Cancel
                            </button>
                        )}

                    </form>

                    <h3>Student List</h3>

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {students.map(student => (

                                <tr key={student.id}>

                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>

                                    <td>

                                        <button
                                            onClick={() =>
                                                editStudent(student)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default App;