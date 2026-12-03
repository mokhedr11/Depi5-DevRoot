
/**
 * REMS database layer.
 *
 * Production: MySQL. Set MYSQL_URL or DATABASE_URL.
 * Local demo: SQLite via node:sqlite (Node >= 22).
 */
'use strict';

const fs = require('fs');
const path = require('path');

const MYSQL_URL = process.env.MYSQL_URL || process.env.DATABASE_URL || '';
const SQLITE_FILE =
  process.env.SQLITE_FILE || path.join(__dirname, '..', 'db', 'rems.sqlite');

let driver;
let pool;
let sdb;

function init() {
  if (driver) return driver;

  if (MYSQL_URL) {
    const mysql = require('mysql2/promise');

    pool = mysql.createPool(MYSQL_URL);
    driver = 'mysql';
  } else {
    const { DatabaseSync } = require('node:sqlite');

    fs.mkdirSync(path.dirname(SQLITE_FILE), { recursive: true });
    sdb = new DatabaseSync(SQLITE_FILE);
    sdb.exec('PRAGMA foreign_keys = ON;');

    driver = 'sqlite';
  }

  return driver;
}

function usingMysql() {
  return init() === 'mysql';
}

/** Run a SELECT and return all rows. */
async function all(sql, params = []) {
  init();

  if (driver === 'mysql') {
    const [rows] = await pool.query(sql, params);
    return rows;
  }

  return sdb.prepare(sql).all(...params);
}

/** Run a SELECT and return the first row. */
async function get(sql, params = []) {
  init();

  if (driver === 'mysql') {
    const [rows] = await pool.query(sql, params);
    return rows[0];
  }

  return sdb.prepare(sql).get(...params);
}

/** Run INSERT, UPDATE, or DELETE. */
async function run(sql, params = []) {
  init();

  if (driver === 'mysql') {
    const [res] = await pool.query(sql, params);

    return {
      changes: res.affectedRows,
      insertId: res.insertId
    };
  }

  const res = sdb.prepare(sql).run(...params);

  return {
    changes: res.changes,
    insertId: Number(res.lastInsertRowid)
  };
}

/** Execute a multi-statement SQL script. */
async function exec(script) {
  init();

  if (driver === 'mysql') {
    const conn = await pool.getConnection();

    try {
      const statements = script
        .split(/;\s*[\r\n]+/)
        .map(statement =>
          statement
            .split('\n')
            .filter(line => !line.trim().startsWith('--'))
            .join('\n')
            .trim()
        )
        .filter(statement => statement);

      for (const statement of statements) {
        await conn.query(statement);
      }
    } finally {
      conn.release();
    }

    return;
  }

  sdb.exec(script);
}

/** Create tables if they do not exist. */
async function migrate() {
  const file = usingMysql()
    ? path.join(__dirname, '..', 'db', 'schema.mysql.sql')
    : path.join(__dirname, '..', 'db', 'schema.sqlite.sql');

  const schema = fs.readFileSync(file, 'utf8');

  await exec(schema);
}

module.exports = {
  init,
  usingMysql,
  all,
  get,
  run,
  exec,
  migrate
};
