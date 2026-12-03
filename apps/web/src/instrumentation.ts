export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const mongoUri = process.env.MONGODB_URI?.trim();
  const hasMongo = Boolean(mongoUri);
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());
  const hasBrevo = Boolean(process.env.BREVO_API_KEY?.trim());
  const hasRazorpay = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );

  console.log(
    `[gotoresume] Env check -> MongoDB: ${hasMongo ? 'SET' : 'NOT SET'} | Groq: ${hasGroq ? 'SET' : 'NOT SET'} | Brevo: ${hasBrevo ? 'SET' : 'NOT SET'} | Razorpay: ${hasRazorpay ? 'SET' : 'NOT SET'}`
  );

  if (mongoUri) {
    try {
      const mongoose = (await import('mongoose')).default;
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(mongoUri, { bufferCommands: false });
      }
      console.log('[gotoresume] MongoDB connected');
    } catch (err) {
      console.error('[gotoresume] MongoDB connection failed:', err);
    }
  } else {
    console.log('[gotoresume] MONGODB_URI not set — using local JSON store (.data/db.json)');
  }
}
