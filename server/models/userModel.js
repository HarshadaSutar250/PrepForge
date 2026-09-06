const db = require("../config/db");

const createUser = async (name, email, password) => {
  const query = `
    INSERT INTO users (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, role, created_at;
  `;

  const values = [name, email, password];

  const result = await db.query(query, values);

  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const query = `
    SELECT id, name, email, password, role, created_at
    FROM users
    WHERE email = $1;
  `;

  const result = await db.query(query, [email]);

  return result.rows[0];
};

module.exports = {
  createUser,
  findUserByEmail
};