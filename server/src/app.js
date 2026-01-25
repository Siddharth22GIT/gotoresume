import path from "path"
import { fileURLToPath } from "url"

import express from "express"
import session from "express-session"
import passport from "passport"
import connectDB from "./config/db.js"

// Register passport strategies
import "./config/passport.js"

// Routes
import authRoutes from "./routes/auth.routes.js"
import userRoutes from "./routes/user.routes.js"

const app = express()
connectDB()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Body parser
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Session setup
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
)

// Passport setup
app.use(passport.initialize())
app.use(passport.session())

// Routes
app.use("/auth", authRoutes)
app.use("/user", userRoutes)

// Serve frontend
app.use(express.static(path.join(__dirname, "../../client")))

// Test route
app.get("/", (req, res) => {
  res.send("Uniqly backend is running 🚀")
})

export default app
