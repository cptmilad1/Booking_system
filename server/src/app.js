require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const express = require('express');
const cookieParser = require('cookie-parser');
const app = express();
const authRouter = require('./auth/router/router');
const router = require('../src/router/router')
const errorHandler = require('./handlers/errorHandler')

app.use(express.json());
app.use(express.urlencoded())
app.use(cookieParser());

app.use('/auth', authRouter);
app.use('/', router);
app.use(errorHandler);


app.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});