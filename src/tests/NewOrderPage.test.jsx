import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NewOrderPage from '../pages/NewOrderPage';
import { getCardapio, criarPedido } from '../api/api';

jest.mock('../api/api', () => ({
  getCardapio: jest.fn(),
  criarPedido: jest.fn(),
}));

const mockCardapio = [
  { id: 1, nome: 'X-Burguer', preco: 20, categoria: 'Sanduíches' },
  { id: 2, nome: 'Coca-Cola', preco: 8, categoria: 'Bebidas' },
];

describe('Testes unitários - Novo Pedido', () => {
  const renderPage = async () => {
    render(
      <MemoryRouter>
        <NewOrderPage />
      </MemoryRouter>
    );
    await waitFor(() => expect(getCardapio).toHaveBeenCalled());
  };

  beforeEach(() => {
    getCardapio.mockResolvedValue({ data: mockCardapio });
    criarPedido.mockResolvedValue({ data: { id: 1 } });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('deve renderizar o campo Nome do cliente', async () => {
    await renderPage();

    const inputCliente = screen.getByTestId('input-cliente');

    expect(inputCliente).toBeInTheDocument();
  });

  test('deve permitir digitar o nome do cliente', async () => {
    await renderPage();

    const inputCliente = screen.getByTestId('input-cliente');

    fireEvent.change(inputCliente, {
      target: { value: 'Ana Lima' },
    });

    expect(inputCliente.value).toBe('Ana Lima');
  });

  test('deve renderizar o botão Registrar Pedido', async () => {
    await renderPage();

    const botaoRegistrar = screen.getByTestId('btn-registrar-pedido');

    expect(botaoRegistrar).toBeInTheDocument();
  });

  test('deve exibir erro ao clicar em Registrar Pedido sem dados obrigatórios', async () => {
    await renderPage();

    const botaoRegistrar = screen.getByTestId('btn-registrar-pedido');

    fireEvent.click(botaoRegistrar);

    const alertaErro = screen.getByTestId('alert-erro');

    expect(alertaErro).toBeInTheDocument();
  });

  test('deve renderizar campo Observações e permitir digitar', async () => {
    await renderPage();

    const inputObservacao = screen.getByTestId('input-observacao');

    fireEvent.change(inputObservacao, {
      target: { value: 'Sem cebola, por favor' },
    });

    expect(inputObservacao.value).toBe('Sem cebola, por favor');
  });

  test('deve adicionar item ao pedido e exibir tabela com total', async () => {
    await renderPage();

    const selectProduto = screen.getByLabelText(/produto/i);
    const inputQuantidade = screen.getByTestId('input-quantidade');
    const botaoAdicionar = screen.getByTestId('btn-adicionar-item');

    fireEvent.mouseDown(selectProduto);
    fireEvent.click(await screen.findByText(/X-Burguer/i));
    fireEvent.change(inputQuantidade, { target: { value: 2 } });
    fireEvent.click(botaoAdicionar);

    expect(await screen.findByTestId('tabela-itens')).toBeInTheDocument();
    expect(screen.getByText('X-Burguer')).toBeInTheDocument();
    expect(screen.getByText('R$ 40.00')).toBeInTheDocument();
  });

  test('deve atualizar quantidade ao adicionar o mesmo item duas vezes', async () => {
    await renderPage();

    const selectProduto = screen.getByLabelText(/produto/i);
    const botaoAdicionar = screen.getByTestId('btn-adicionar-item');

    fireEvent.mouseDown(selectProduto);
    fireEvent.click(await screen.findByText(/Coca-Cola/i));
    fireEvent.click(botaoAdicionar);

    fireEvent.mouseDown(selectProduto);
    fireEvent.click(await screen.findByText(/Coca-Cola/i));
    fireEvent.click(botaoAdicionar);

    expect(await screen.findByTestId('tabela-itens')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('R$ 16.00')).toBeInTheDocument();
  });

  test('deve remover item do pedido', async () => {
    await renderPage();

    const selectProduto = screen.getByLabelText(/produto/i);
    const botaoAdicionar = screen.getByTestId('btn-adicionar-item');

    fireEvent.mouseDown(selectProduto);
    fireEvent.click(await screen.findByText(/X-Burguer/i));
    fireEvent.click(botaoAdicionar);

    const botaoRemover = await screen.findByTestId('btn-remover-1');
    fireEvent.click(botaoRemover);

    expect(screen.queryByTestId('tabela-itens')).not.toBeInTheDocument();
  });

  test('deve registrar pedido com sucesso e exibir alerta de sucesso', async () => {
    await renderPage();

    fireEvent.change(screen.getByTestId('input-cliente'), {
      target: { value: 'Carlos' },
    });
    const selectProduto = screen.getByLabelText(/produto/i);

    fireEvent.mouseDown(selectProduto);
    fireEvent.click(await screen.findByText(/X-Burguer/i));
    fireEvent.click(screen.getByTestId('btn-adicionar-item'));

    fireEvent.click(screen.getByTestId('btn-registrar-pedido'));

    expect(criarPedido).toHaveBeenCalledWith(expect.objectContaining({ cliente: 'Carlos' }));
    expect(await screen.findByTestId('alert-sucesso')).toBeInTheDocument();
  });

  test('deve exibir erro ao registrar sem itens adicionados', async () => {
    await renderPage();

    fireEvent.change(screen.getByTestId('input-cliente'), {
      target: { value: 'Helena' },
    });
    fireEvent.click(screen.getByTestId('btn-registrar-pedido'));

    const alertaErro = await screen.findByTestId('alert-erro');
    expect(alertaErro).toHaveTextContent('Adicione pelo menos um item.');
  });

  test('deve exibir erro quando API falhar ao registrar pedido', async () => {
    criarPedido.mockRejectedValueOnce(new Error('Falha de conexão'));

    await renderPage();

    fireEvent.change(screen.getByTestId('input-cliente'), {
      target: { value: 'Fernanda' },
    });
    const selectProduto = screen.getByLabelText(/produto/i);

    fireEvent.mouseDown(selectProduto);
    fireEvent.click(await screen.findByText(/X-Burguer/i));
    fireEvent.click(screen.getByTestId('btn-adicionar-item'));
    fireEvent.click(screen.getByTestId('btn-registrar-pedido'));

    const alertaErro = await screen.findByTestId('alert-erro');
    expect(alertaErro).toHaveTextContent('Erro ao registrar pedido. Tente novamente.');
  });
});
