process.env.NODE_ENV = 'test';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const mockDb = {
  usuarios: [],
  categorias: [{ id_categoria: 1, nome: 'Roupas e Calçados' }],
  produtos: [],
  doacoes: [],
  mensagens: [],
};

function resetMockDb() {
  const hash1 = bcrypt.hashSync('senha123', 4);
  const hash2 = bcrypt.hashSync('senha456', 4);

  mockDb.usuarios = [
    {
      id_usuario: 1,
      nome: 'Alice Doadora',
      email: 'alice@example.com',
      senhaHash: hash1,
      telefone: '85999990001',
      cidade: 'Fortaleza',
      bairro: 'Centro',
      avatarUrl: null,
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-01T00:00:00Z'),
    },
    {
      id_usuario: 2,
      nome: 'Bruno Receptor',
      email: 'bruno@example.com',
      senhaHash: hash2,
      telefone: '85999990002',
      cidade: 'Fortaleza',
      bairro: 'Aldeota',
      avatarUrl: null,
      createdAt: new Date('2026-01-02T00:00:00Z'),
      updatedAt: new Date('2026-01-02T00:00:00Z'),
    },
  ];
  mockDb.categorias = [
    { id_categoria: 1, nome: 'Roupas e Calçados' },
    { id_categoria: 2, nome: 'Livros e Materiais' },
  ];
  mockDb.produtos = [
    {
      id_produto: 10,
      titulo: 'Casaco de Lã',
      descricao: 'Casaco tamanho M em ótimo estado',
      condicao: 'pouco uso',
      imagemUrl: null,
      status: 'DISPONIVEL',
      quantidade: 2,
      cidade: 'Fortaleza',
      bairro: 'Centro',
      endereco: null,
      doadorId: 1,
      categoriaId: 1,
      createdAt: new Date('2026-01-05T00:00:00Z'),
      updatedAt: new Date('2026-01-05T00:00:00Z'),
    },
  ];
  mockDb.doacoes = [
    {
      id_doacao: 100,
      status: 'PENDENTE',
      quantidade: 1,
      observacao: 'Posso buscar amanhã',
      criadaEm: new Date('2026-01-06T00:00:00Z'),
      concluidaEm: null,
      produtoId: 10,
      doadorId: 1,
      receptorId: 2,
    },
  ];
  mockDb.mensagens = [
    {
      id_mensagem: 1000,
      conteudo: 'Olá, ainda está disponível?',
      enviadoEm: new Date('2026-01-06T01:00:00Z'),
      autorId: 2,
      doacaoId: 100,
    },
  ];
}

function mockApplySelect(obj, select) {
  if (!obj) return null;
  if (!select) return { ...obj };
  const out = {};
  for (const [k, v] of Object.entries(select)) {
    if (v === true) out[k] = obj[k];
  }
  return out;
}

function mockEnrichProduto(p) {
  if (!p) return null;
  const doador = mockDb.usuarios.find((u) => u.id_usuario === p.doadorId);
  const categoria = mockDb.categorias.find((c) => c.id_categoria === p.categoriaId);
  return {
    ...p,
    doador: doador
      ? {
          id_usuario: doador.id_usuario,
          nome: doador.nome,
          avatarUrl: doador.avatarUrl,
          cidade: doador.cidade,
          bairro: doador.bairro,
        }
      : null,
    categoria: categoria ? { ...categoria } : null,
  };
}

function mockEnrichDoacao(d) {
  if (!d) return null;
  const produto = mockDb.produtos.find((p) => p.id_produto === d.produtoId);
  const doador = mockDb.usuarios.find((u) => u.id_usuario === d.doadorId);
  const receptor = mockDb.usuarios.find((u) => u.id_usuario === d.receptorId);
  const mensagens = mockDb.mensagens
    .filter((m) => m.doacaoId === d.id_doacao)
    .map((m) => {
      const autor = mockDb.usuarios.find((u) => u.id_usuario === m.autorId);
      return {
        ...m,
        autor: autor
          ? { id_usuario: autor.id_usuario, nome: autor.nome, avatarUrl: autor.avatarUrl }
          : null,
      };
    });

  return {
    ...d,
    produto: produto
      ? {
          id_produto: produto.id_produto,
          titulo: produto.titulo,
          status: produto.status,
          quantidade: produto.quantidade,
          imagemUrl: produto.imagemUrl,
          doadorId: produto.doadorId,
        }
      : null,
    doador: doador
      ? {
          id_usuario: doador.id_usuario,
          nome: doador.nome,
          avatarUrl: doador.avatarUrl,
          cidade: doador.cidade,
          bairro: doador.bairro,
        }
      : null,
    receptor: receptor
      ? {
          id_usuario: receptor.id_usuario,
          nome: receptor.nome,
          avatarUrl: receptor.avatarUrl,
          cidade: receptor.cidade,
          bairro: receptor.bairro,
        }
      : null,
    mensagens,
  };
}

jest.mock('../src/prisma', () => {
  const client = {
    usuario: {
      findMany: jest.fn(async ({ select } = {}) =>
        mockDb.usuarios.map((u) => mockApplySelect(u, select))
      ),
      findUnique: jest.fn(async ({ where, select }) => {
        const found = mockDb.usuarios.find((u) =>
          where.id_usuario !== undefined
            ? u.id_usuario === where.id_usuario
            : u.email === where.email
        );
        return mockApplySelect(found, select);
      }),
      create: jest.fn(async ({ data, select }) => {
        const created = {
          id_usuario: mockDb.usuarios.length + 1,
          telefone: null,
          cidade: null,
          bairro: null,
          avatarUrl: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...data,
        };
        mockDb.usuarios.push(created);
        return mockApplySelect(created, select);
      }),
      update: jest.fn(async ({ where, data, select }) => {
        const idx = mockDb.usuarios.findIndex((u) => u.id_usuario === where.id_usuario);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        mockDb.usuarios[idx] = { ...mockDb.usuarios[idx], ...data, updatedAt: new Date() };
        return mockApplySelect(mockDb.usuarios[idx], select);
      }),
      delete: jest.fn(async ({ where }) => {
        const idx = mockDb.usuarios.findIndex((u) => u.id_usuario === where.id_usuario);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        const [removed] = mockDb.usuarios.splice(idx, 1);
        return removed;
      }),
    },
    categoria: {
      findMany: jest.fn(async () => [...mockDb.categorias]),
      findUnique: jest.fn(async ({ where }) =>
        mockDb.categorias.find((c) => c.id_categoria === where.id_categoria) || null
      ),
      create: jest.fn(async ({ data }) => {
        if (mockDb.categorias.some((c) => c.nome === data.nome)) {
          const err = new Error('Duplicate');
          err.code = 'P2002';
          throw err;
        }
        const created = { id_categoria: mockDb.categorias.length + 1, nome: data.nome };
        mockDb.categorias.push(created);
        return created;
      }),
      update: jest.fn(async ({ where, data }) => {
        const idx = mockDb.categorias.findIndex((c) => c.id_categoria === where.id_categoria);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        mockDb.categorias[idx] = { ...mockDb.categorias[idx], ...data };
        return mockDb.categorias[idx];
      }),
      delete: jest.fn(async ({ where }) => {
        const idx = mockDb.categorias.findIndex((c) => c.id_categoria === where.id_categoria);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        const [removed] = mockDb.categorias.splice(idx, 1);
        return removed;
      }),
    },
    produto: {
      findMany: jest.fn(async ({ where = {} } = {}) => {
        let list = [...mockDb.produtos];
        if (where.status) list = list.filter((p) => p.status === where.status);
        if (where.categoriaId) list = list.filter((p) => p.categoriaId === where.categoriaId);
        if (where.doadorId) list = list.filter((p) => p.doadorId === where.doadorId);
        if (where.OR) {
          const q = where.OR[0]?.titulo?.contains?.toLowerCase() || '';
          list = list.filter((p) =>
            `${p.titulo} ${p.descricao} ${p.cidade || ''} ${p.bairro || ''}`
              .toLowerCase()
              .includes(q)
          );
        }
        return list.map(mockEnrichProduto);
      }),
      findUnique: jest.fn(async ({ where, include }) => {
        const found = mockDb.produtos.find((p) => p.id_produto === where.id_produto) || null;
        if (!found) return null;
        return include ? mockEnrichProduto(found) : { ...found };
      }),
      create: jest.fn(async ({ data }) => {
        const created = {
          id_produto: 10 + mockDb.produtos.length + 1,
          status: 'DISPONIVEL',
          condicao: null,
          imagemUrl: null,
          cidade: null,
          bairro: null,
          endereco: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...data,
        };
        mockDb.produtos.push(created);
        return mockEnrichProduto(created);
      }),
      update: jest.fn(async ({ where, data, include }) => {
        const idx = mockDb.produtos.findIndex((p) => p.id_produto === where.id_produto);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        mockDb.produtos[idx] = { ...mockDb.produtos[idx], ...data, updatedAt: new Date() };
        return include ? mockEnrichProduto(mockDb.produtos[idx]) : { ...mockDb.produtos[idx] };
      }),
      delete: jest.fn(async ({ where }) => {
        const idx = mockDb.produtos.findIndex((p) => p.id_produto === where.id_produto);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        const [removed] = mockDb.produtos.splice(idx, 1);
        return removed;
      }),
    },
    doacao: {
      findMany: jest.fn(async ({ where } = {}) => {
        let list = [...mockDb.doacoes];
        const andList = where?.AND || [];
        for (const cond of andList) {
          if (cond.OR) {
            const ids = cond.OR;
            list = list.filter((d) =>
              ids.some(
                (part) =>
                  (part.doadorId !== undefined && d.doadorId === part.doadorId) ||
                  (part.receptorId !== undefined && d.receptorId === part.receptorId)
              )
            );
          }
          if (cond.doadorId !== undefined) list = list.filter((d) => d.doadorId === cond.doadorId);
          if (cond.receptorId !== undefined) list = list.filter((d) => d.receptorId === cond.receptorId);
          if (cond.produtoId !== undefined) list = list.filter((d) => d.produtoId === cond.produtoId);
          if (cond.status !== undefined) list = list.filter((d) => d.status === cond.status);
        }
        return list.map(mockEnrichDoacao);
      }),
      findUnique: jest.fn(async ({ where }) => {
        const found = mockDb.doacoes.find((d) => d.id_doacao === where.id_doacao) || null;
        return found ? mockEnrichDoacao(found) : null;
      }),
      findFirst: jest.fn(async ({ where }) => {
        return (
          mockDb.doacoes.find(
            (d) =>
              d.produtoId === where.produtoId &&
              d.receptorId === where.receptorId &&
              d.status === where.status
          ) || null
        );
      }),
      create: jest.fn(async ({ data }) => {
        const created = {
          id_doacao: 100 + mockDb.doacoes.length + 1,
          status: 'PENDENTE',
          observacao: null,
          criadaEm: new Date(),
          concluidaEm: null,
          ...data,
        };
        mockDb.doacoes.push(created);
        return mockEnrichDoacao(created);
      }),
      update: jest.fn(async ({ where, data }) => {
        const idx = mockDb.doacoes.findIndex((d) => d.id_doacao === where.id_doacao);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        mockDb.doacoes[idx] = { ...mockDb.doacoes[idx], ...data };
        return mockEnrichDoacao(mockDb.doacoes[idx]);
      }),
      delete: jest.fn(async ({ where }) => {
        const idx = mockDb.doacoes.findIndex((d) => d.id_doacao === where.id_doacao);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        const [removed] = mockDb.doacoes.splice(idx, 1);
        return removed;
      }),
    },
    mensagem: {
      findMany: jest.fn(async ({ where } = {}) => {
        let list = [...mockDb.mensagens];
        if (where?.doacaoId !== undefined) {
          list = list.filter((m) => m.doacaoId === where.doacaoId);
        } else if (where?.doacao?.OR) {
          const uid = where.doacao.OR[0].doadorId;
          list = list.filter((m) => {
            const doacao = mockDb.doacoes.find((d) => d.id_doacao === m.doacaoId);
            return doacao && (doacao.doadorId === uid || doacao.receptorId === uid);
          });
        }
        return list.map((m) => {
          const autor = mockDb.usuarios.find((u) => u.id_usuario === m.autorId);
          return {
            ...m,
            autor: autor
              ? { id_usuario: autor.id_usuario, nome: autor.nome, avatarUrl: autor.avatarUrl }
              : null,
          };
        });
      }),
      findUnique: jest.fn(async ({ where }) => {
        const found = mockDb.mensagens.find((m) => m.id_mensagem === where.id_mensagem);
        if (!found) return null;
        const doacao = mockDb.doacoes.find((d) => d.id_doacao === found.doacaoId);
        const autor = mockDb.usuarios.find((u) => u.id_usuario === found.autorId);
        return {
          ...found,
          autor: autor
            ? { id_usuario: autor.id_usuario, nome: autor.nome, avatarUrl: autor.avatarUrl }
            : null,
          doacao: doacao
            ? { id_doacao: doacao.id_doacao, doadorId: doacao.doadorId, receptorId: doacao.receptorId }
            : null,
        };
      }),
      create: jest.fn(async ({ data }) => {
        const created = {
          id_mensagem: 1000 + mockDb.mensagens.length + 1,
          enviadoEm: new Date(),
          ...data,
        };
        mockDb.mensagens.push(created);
        const autor = mockDb.usuarios.find((u) => u.id_usuario === created.autorId);
        return {
          ...created,
          autor: autor
            ? { id_usuario: autor.id_usuario, nome: autor.nome, avatarUrl: autor.avatarUrl }
            : null,
        };
      }),
      delete: jest.fn(async ({ where }) => {
        const idx = mockDb.mensagens.findIndex((m) => m.id_mensagem === where.id_mensagem);
        if (idx === -1) {
          const err = new Error('Not found');
          err.code = 'P2025';
          throw err;
        }
        const [removed] = mockDb.mensagens.splice(idx, 1);
        return removed;
      }),
    },
    $transaction: jest.fn(async (cb) => cb(client)),
  };
  return client;
});

const app = require('../src/app');
const { getJwtSecret } = require('../src/config/env');

function makeToken(id, email) {
  return jwt.sign({ id, email }, getJwtSecret(), { expiresIn: '1h' });
}

beforeEach(() => {
  resetMockDb();
});

describe('Health e fallback 404', () => {
  it('GET /api/health retorna ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('Rota inexistente retorna 404 JSON', async () => {
    const res = await request(app).get('/api/rota-que-nao-existe');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});

describe('Autenticação e Usuários', () => {
  it('POST /api/usuarios registra usuário e retorna token sem senhaHash', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .send({ name: 'Carla', email: 'Carla@Example.com', password: 'segredo123', cidade: 'Recife' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.email).toBe('carla@example.com');
    expect(res.body).not.toHaveProperty('senhaHash');
  });

  it('POST /api/usuarios/login autentica usuário válido', async () => {
    const res = await request(app)
      .post('/api/usuarios/login')
      .send({ email: 'alice@example.com', senha: 'senha123' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).not.toHaveProperty('senhaHash');
  });

  it('GET /api/usuarios/me exige token e retorna usuário autenticado', async () => {
    const unauth = await request(app).get('/api/usuarios/me');
    expect(unauth.statusCode).toBe(401);

    const token = makeToken(1, 'alice@example.com');
    const auth = await request(app)
      .get('/api/usuarios/me')
      .set('Authorization', `Bearer ${token}`);

    expect(auth.statusCode).toBe(200);
    expect(auth.body.id_usuario).toBe(1);
    expect(auth.body).not.toHaveProperty('senhaHash');
  });

  it('PUT /api/usuarios/:id bloqueia edição de outro usuário (IDOR)', async () => {
    const tokenBruno = makeToken(2, 'bruno@example.com');
    const res = await request(app)
      .put('/api/usuarios/1')
      .set('Authorization', `Bearer ${tokenBruno}`)
      .send({ nome: 'Hacker' });

    expect(res.statusCode).toBe(403);
  });

  it('PUT /api/usuarios/me/password valida senha atual antes de alterar', async () => {
    const tokenAlice = makeToken(1, 'alice@example.com');

    const wrong = await request(app)
      .put('/api/usuarios/me/password')
      .set('Authorization', `Bearer ${tokenAlice}`)
      .send({ current: 'errada', next: 'nova1234' });
    expect(wrong.statusCode).toBe(401);

    const ok = await request(app)
      .put('/api/usuarios/me/password')
      .set('Authorization', `Bearer ${tokenAlice}`)
      .send({ current: 'senha123', next: 'nova1234' });
    expect(ok.statusCode).toBe(200);
  });
});

describe('Produtos e Categorias', () => {
  it('GET /api/produtos lista produtos com busca ?q= e inclui doador/categoria', async () => {
    const res = await request(app).get('/api/produtos?q=casaco');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].doador).toHaveProperty('nome', 'Alice Doadora');
    expect(res.body[0].doador).not.toHaveProperty('senhaHash');
  });

  it('POST /api/produtos exige auth e valida titulo/categoria', async () => {
    const unauth = await request(app).post('/api/produtos').send({ titulo: 'Mesa' });
    expect(unauth.statusCode).toBe(401);

    const token = makeToken(1, 'alice@example.com');
    const bad = await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'A', descricao: 'Desc', categoriaId: 1 });
    expect(bad.statusCode).toBe(400);

    const ok = await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Livro de JS',
        descricao: 'Livro em ótimo estado',
        categoriaId: 2,
        quantidade: 1,
      });
    expect(ok.statusCode).toBe(201);
    expect(ok.body.doadorId).toBe(1);
  });

  it('PUT /api/produtos/:id_produto bloqueia edição por usuário que não é o doador', async () => {
    const tokenBruno = makeToken(2, 'bruno@example.com');
    const res = await request(app)
      .put('/api/produtos/10')
      .set('Authorization', `Bearer ${tokenBruno}`)
      .send({ titulo: 'Alterado' });

    expect(res.statusCode).toBe(403);
  });
});

describe('Doações e Mensagens', () => {
  it('Bloqueia acesso não autenticado a doações e mensagens', async () => {
    const d = await request(app).get('/api/doacoes');
    const m = await request(app).get('/api/mensagens');
    expect(d.statusCode).toBe(401);
    expect(m.statusCode).toBe(401);
  });

  it('POST /api/doacoes impede solicitar o próprio produto e impede duplicidade pendente', async () => {
    const tokenAlice = makeToken(1, 'alice@example.com');
    const own = await request(app)
      .post('/api/doacoes')
      .set('Authorization', `Bearer ${tokenAlice}`)
      .send({ produtoId: 10 });
    expect(own.statusCode).toBe(400);

    const tokenBruno = makeToken(2, 'bruno@example.com');
    const dup = await request(app)
      .post('/api/doacoes')
      .set('Authorization', `Bearer ${tokenBruno}`)
      .send({ produtoId: 10 });
    expect(dup.statusCode).toBe(409);
  });

  it('PUT /api/doacoes/:id_doacao só permite ao doador concluir e decrementa quantidade do produto', async () => {
    const tokenBruno = makeToken(2, 'bruno@example.com');
    const forbidden = await request(app)
      .put('/api/doacoes/100')
      .set('Authorization', `Bearer ${tokenBruno}`)
      .send({ status: 'CONCLUIDA' });
    expect(forbidden.statusCode).toBe(403);

    const tokenAlice = makeToken(1, 'alice@example.com');
    const ok = await request(app)
      .put('/api/doacoes/100')
      .set('Authorization', `Bearer ${tokenAlice}`)
      .send({ status: 'CONCLUIDA' });
    expect(ok.statusCode).toBe(200);
    expect(ok.body.status).toBe('CONCLUIDA');
    expect(mockDb.produtos[0].quantidade).toBe(1);
  });

  it('POST e GET /api/mensagens permitem apenas participantes da doação e derivam autorId do JWT', async () => {
    const tokenTerceiro = makeToken(99, 'outro@example.com');
    const forbiddenGet = await request(app)
      .get('/api/mensagens/doacao/100')
      .set('Authorization', `Bearer ${tokenTerceiro}`);
    expect(forbiddenGet.statusCode).toBe(403);

    const tokenAlice = makeToken(1, 'alice@example.com');
    const okPost = await request(app)
      .post('/api/mensagens')
      .set('Authorization', `Bearer ${tokenAlice}`)
      .send({ doacaoId: 100, autorId: 999, conteudo: 'Combinado para amanhã!' });
    expect(okPost.statusCode).toBe(201);
    expect(okPost.body.autorId).toBe(1);

    const okGet = await request(app)
      .get('/api/mensagens/doacao/100')
      .set('Authorization', `Bearer ${tokenAlice}`);
    expect(okGet.statusCode).toBe(200);
    expect(okGet.body).toHaveLength(2);
  });
});
