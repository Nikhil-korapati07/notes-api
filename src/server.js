const app = require('./app');

// In a real app, this would come from config/env
const PORT = process.env.PORT || 3000;

// Start HTTP server
app.listen(PORT, () => {
  console.log(`Notes API listening on port ${PORT}`);
});

