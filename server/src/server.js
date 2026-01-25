import app from "./app.js"

const PORT = process.env.PORT || 2822

app.listen(PORT, () => {
  console.log(`🚀 Uniqly listening at http://localhost:${PORT}`)
})
