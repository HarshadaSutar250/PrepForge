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
    WHERE lower(email) = $1;
  `;

  const result = await db.query(query, [email]);

  return result.rows[0];
};

const findUserById = async (id) => {
  const query = `
    SELECT id, name, email, role, created_at
    FROM users
    WHERE id = $1;
  `;

  const result = await db.query(query, [id]);

  return result.rows[0];
};

const updateUserProfile = async (id, name, email) => {
  const query = `
    UPDATE users
    SET name = $2, email = $3
    WHERE id = $1
    RETURNING id, name, email, role, created_at;
  `;

  const result = await db.query(query, [id, name, email]);

  return result.rows[0];
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserProfile,
};