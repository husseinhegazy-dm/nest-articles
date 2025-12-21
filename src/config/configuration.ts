export default () => ({
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3001,
  database: {
    url: process.env.DATABASE_URL,
  },
});
