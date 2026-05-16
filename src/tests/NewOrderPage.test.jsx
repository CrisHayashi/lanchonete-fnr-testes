import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NewOrderPage from '../pages/NewOrderPage';

describe('Testes unitários - Novo Pedido', () => {
  test('deve renderizar o campo Nome do cliente', () => {
    render(
      <MemoryRouter>
        <NewOrderPage />
      </MemoryRouter>
    );

    const inputCliente = screen.getByTestId('input-cliente');

    expect(inputCliente).toBeInTheDocument();
  });

  test('deve permitir digitar o nome do cliente', () => {
    render(
      <MemoryRouter>
        <NewOrderPage />
      </MemoryRouter>
    );

    const inputCliente = screen.getByTestId('input-cliente');

    fireEvent.change(inputCliente, {
      target: { value: 'Ana Lima' },
    });

    expect(inputCliente.value).toBe('Ana Lima');
  });

  test('deve renderizar o botão Registrar Pedido', () => {
    render(
      <MemoryRouter>
        <NewOrderPage />
      </MemoryRouter>
    );

    const botaoRegistrar = screen.getByTestId('btn-registrar-pedido');

    expect(botaoRegistrar).toBeInTheDocument();
  });

  test('deve exibir erro ao clicar em Registrar Pedido sem dados obrigatórios', () => {
    render(
      <MemoryRouter>
        <NewOrderPage />
      </MemoryRouter>
    );

    const botaoRegistrar = screen.getByTestId('btn-registrar-pedido');

    fireEvent.click(botaoRegistrar);

    const alertaErro = screen.getByTestId('alert-erro');

    expect(alertaErro).toBeInTheDocument();
  });
});