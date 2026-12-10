const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const router = express.Router();

function separarNome(nome) {
  const i = nome.indexOf(' ');
  if (i === -1) return { primeiroNome: nome, apelido: '' };
  return { primeiroNome: nome.slice(0, i), apelido: nome.slice(i + 1) };
}

function paraBooleano(valor) {
  return valor === null ? null : Boolean(valor);
}

function formatarCliente(row) {
  return {
    id: row.idPessoa,
    ...separarNome(row.nome),
    email: row.email,
    telefone: row.telefone,
    preferencias: {
      lembretesDevolucao: paraBooleano(row.lembretesDevolucao),
      atualizacoesAluguer: paraBooleano(row.atualizacoesAluguer),
    },
  };
}

async function buscarCliente(id) {
  const [rows] = await pool.query(
    `SELECT p.idPessoa, p.nome, p.email, p.telefone,
            c.lembretesDevolucao, c.atualizacoesAluguer
       FROM Pessoa p
       JOIN Cliente c ON c.idPessoa = p.idPessoa
      WHERE p.idPessoa = ? AND p.dataEliminacao IS NULL`,
    [id]
  );
  return rows[0] || null;
}

// TODO: Valida o id e confirma que o cliente existe
router.param('id', async (req, res, next, id) => {
  const idCliente = Number(id);
  if (!Number.isInteger(idCliente) || idCliente <= 0) {
    return res.status(400).json({ message: 'Identificador inválido' });
  }
  const cliente = await buscarCliente(idCliente);
  if (!cliente) {
    return res.status(404).json({ message: 'Cliente não encontrado' });
  }
  req.cliente = cliente;
  next();
});

//TODO: Perfil e preferências
router.get('/:id', (req, res) => {
  res.json(formatarCliente(req.cliente));
});

//TODO: Nome, email e telefone
router.put('/:id', async (req, res) => {
  const primeiroNome = String(req.body.primeiroNome || '').trim();
  const apelido = String(req.body.apelido || '').trim();
  const email = String(req.body.email || '').trim();
  const telefone = String(req.body.telefone || '').trim() || null;

  if (!primeiroNome) {
    return res.status(400).json({ message: 'O nome é obrigatório' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Email inválido' });
  }

  const nome = `${primeiroNome} ${apelido}`.trim();

  try {
    await pool.query(
      'UPDATE Pessoa SET nome = ?, email = ?, telefone = ? WHERE idPessoa = ?',
      [nome, email, telefone, req.cliente.idPessoa]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Este email já está registado' });
    }
    throw error;
  }

  res.json(formatarCliente(await buscarCliente(req.cliente.idPessoa)));
});

//TODO: Preferências de notificações
router.put('/:id/preferencias', async (req, res) => {
  const { lembretesDevolucao, atualizacoesAluguer } = req.body;
  const valido = (v) => v === null || typeof v === 'boolean';

  if (!valido(lembretesDevolucao) || !valido(atualizacoesAluguer)) {
    return res.status(400).json({ message: 'Preferências inválidas' });
  }

  await pool.query(
    'UPDATE Cliente SET lembretesDevolucao = ?, atualizacoesAluguer = ? WHERE idPessoa = ?',
    [lembretesDevolucao, atualizacoesAluguer, req.cliente.idPessoa]
  );

  res.json(formatarCliente(await buscarCliente(req.cliente.idPessoa)));
});

//TODO: Alterar palavra-passe
router.put('/:id/password', async (req, res) => {
  const { passwordAtual, passwordNova } = req.body;

  if (!passwordAtual || !passwordNova) {
    return res.status(400).json({ message: 'Preencha a palavra-passe atual e a nova' });
  }
  if (String(passwordNova).length < 8) {
    return res.status(400).json({ message: 'A nova palavra-passe deve ter pelo menos 8 caracteres' });
  }

  const [rows] = await pool.query('SELECT passwordHash FROM Pessoa WHERE idPessoa = ?', [
    req.cliente.idPessoa,
  ]);
  const correta = await bcrypt.compare(passwordAtual, rows[0].passwordHash);
  if (!correta) {
    return res.status(401).json({ message: 'A palavra-passe atual está incorreta' });
  }

  const hash = await bcrypt.hash(passwordNova, 10);
  await pool.query('UPDATE Pessoa SET passwordHash = ? WHERE idPessoa = ?', [
    hash,
    req.cliente.idPessoa,
  ]);

  res.json({ message: 'Palavra-passe alterada' });
});

module.exports = router;