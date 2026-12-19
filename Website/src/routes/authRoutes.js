const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const router = express.Router();

//TODO: Criar conta
router.post('/registar', async (req, res) => {
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!nome) return res.status(400).json({ message: 'O nome é obrigatório' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Email inválido' });
  if (password.length < 8) {
    return res.status(400).json({ message: 'A palavra-passe deve ter pelo menos 8 caracteres' });
  }

  const hash = await bcrypt.hash(password, 10);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(
      'INSERT INTO Pessoa (nome, email, passwordHash, dataRegisto) VALUES (?, ?, ?, NOW())',
      [nome, email, hash]
    );
    await connection.query('INSERT INTO Cliente (idPessoa) VALUES (?)', [result.insertId]);
    await connection.commit();
    res.status(201).json({ id: result.insertId, nome });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Este email já está registado' });
    }
    throw error;
  } finally {
    connection.release();
  }
});

//TODO: Iniciar sessão
router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  const [rows] = await pool.query(
    `SELECT p.idPessoa, p.nome, p.passwordHash
       FROM Pessoa p
       JOIN Cliente c ON c.idPessoa = p.idPessoa
      WHERE p.email = ? AND p.dataEliminacao IS NULL`,
    [email]
  );
  const pessoa = rows[0];
  const correta = pessoa && (await bcrypt.compare(password, pessoa.passwordHash));
  if (!correta) {
    return res.status(401).json({ message: 'Email ou palavra-passe incorretos' });
  }

  res.json({ id: pessoa.idPessoa, nome: pessoa.nome });
});

module.exports = router;