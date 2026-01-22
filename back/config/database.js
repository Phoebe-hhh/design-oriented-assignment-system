import { Sequelize } from 'sequelize';

const dbName = 'evaluation';
const dbUser = 'root';
const dbPassword = 'phoebe';

const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: 'localhost',
  dialect: 'mysql',
  port: 3306,
});
// 测试数据库连接
sequelize.authenticate()
  .then(() => {
    console.log('Connection has been established successfully.');
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
    console.log('Sequelize user =', sequelize.config.username);

  });

  export default sequelize;