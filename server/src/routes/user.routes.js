import express from "express"

const router = express.Router()

// Logout route
router.get("/logout", (req, res) => {
  req.logout(() => {
    req.session.destroy(() => {
      res.redirect("/login.html")
    })
  })
})

export default router
