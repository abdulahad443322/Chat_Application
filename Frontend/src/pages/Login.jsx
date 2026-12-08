import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
function Login() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [message, setMessage] = useState("")

    const navigate = useNavigate()

    async function handleLogin(e) {
        e.preventDefault()
        setMessage("")

        try {
            const response = await fetch("http://127.0.0.1:8000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            })

            const data = await response.json()

            if (!response.ok) {
                setMessage(data.detail || "Login failed")
                return
            }

            sessionStorage.setItem("access_token", data.access_token)

            const profileResponse = await fetch("http://127.0.0.1:8000/profile", {
                headers: {
                    "Authorization": `Bearer ${data.access_token}`
                }
            })

            const profileData = await profileResponse.json()

            if (!profileResponse.ok) {
                setMessage("Unable to load user profile")
                return
            }

            sessionStorage.setItem("user", JSON.stringify(profileData))

            navigate("/chat")

            setMessage("Login successful")

        } catch (error) {
            setTimeout(() => {
                setMessage('')
            }, 2500)
            setMessage("Unable to connect to the server. Please try again.")
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
                <h1 className="text-2xl font-bold text-center mb-6">
                    Login
                </h1>

                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <label className="block mb-2">Email</label>
                        <input
                            type="email"
                            className="w-full border rounded-md p-2"
                            placeholder="Enter email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block mb-2">Password</label>
                        <input
                            type="password"
                            className="w-full border rounded-md p-2"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700"
                    >
                        Login
                    </button>
                </form>
                <p className='text-red-700'>{message}</p>


                <p className="text-center mt-4">
                    Don't have an account?{" "}
                    <a href="/" className="text-blue-600">
                        Register
                    </a>
                </p>
            </div>
        </div>
    )
}

export default Login
