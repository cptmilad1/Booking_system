const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded())

const authRouter = require('./auth/router/router');
app.use('/auth', authRouter);

const allRoutes = require('../src/router/router')
app.use('/', allRoutes)


app.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});