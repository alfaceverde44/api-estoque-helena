const express = require('express');
const fs = require('fs');
const router = express.Router();

const caminho = './data/produtos.json';

// ler produtos
function lerProdutos() {
    const data = fs.readFileSync(caminho);
    return JSON.parse(data);
}

// salvar produtos
function salvarProdutos(produtos) {
    fs.writeFileSync(caminho, JSON.stringify(produtos, null, 2));
}

// GET todos
router.get('/', (req, res) => {
    try {
        const produtos = lerProdutos();
        res.json(produtos);
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao ler produtos' });
    }
});

// GET por ID
router.get('/:id', (req, res) => {
    try {
        const produtos = lerProdutos();
        const produto = produtos.find(p => p.id == req.params.id);

        if (!produto) {
            return res.status(404).json({ erro: 'Produto não encontrado' });
        }

        res.json(produto);
    } catch {
        res.status(500).json({ erro: 'Erro interno' });
    }
});

// POST criar
router.post('/', (req, res) => {
    try {
        const { nome, preco, descricao, quantidade, categoria } = req.body;

        if (!nome || preco == null) {
            return res.status(400).json({ erro: 'Nome e preço são obrigatórios' });
        }

        if (preco <= 0) {
            return res.status(400).json({ erro: 'Preço deve ser maior que zero' });
        }

        if (quantidade != null && quantidade < 0) {
            return res.status(400).json({ erro: 'Quantidade inválida' });
        }

        const produtos = lerProdutos();

        const novo = {
            id: Date.now(),
            nome,
            descricao,
            preco,
            quantidade: quantidade || 0,
            categoria
        };

        produtos.push(novo);
        salvarProdutos(produtos);

        res.status(201).json(novo);
    } catch {
        res.status(500).json({ erro: 'Erro ao criar produto' });
    }
});

// PUT atualizar
router.put('/:id', (req, res) => {
    try {
        const produtos = lerProdutos();
        const index = produtos.findIndex(p => p.id == req.params.id);

        if (index === -1) {
            return res.status(404).json({ erro: 'Produto não encontrado' });
        }

        produtos[index] = { ...produtos[index], ...req.body };

        salvarProdutos(produtos);

        res.json(produtos[index]);
    } catch {
        res.status(500).json({ erro: 'Erro ao atualizar' });
    }
});

// DELETE
router.delete('/:id', (req, res) => {
    try {
        const produtos = lerProdutos();
        const novos = produtos.filter(p => p.id != req.params.id);

        if (produtos.length === novos.length) {
            return res.status(404).json({ erro: 'Produto não encontrado' });
        }

        salvarProdutos(novos);

        res.json({ mensagem: 'Produto removido com sucesso' });
    } catch {
        res.status(500).json({ erro: 'Erro ao deletar' });
    }
});

module.exports = router;