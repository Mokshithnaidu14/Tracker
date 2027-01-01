import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import LoginPage from './pages/LoginPage';

// [FIX] CRA's Jest cannot load react-router-dom v7 (it fails on "react-router/dom"),
// so the router is replaced with a tiny stand-in for this test.
jest.mock('react-router-dom', () => {
  const React = require('react');
  const Pass = ({ children }) => React.createElement(React.Fragment, null, children);
  return {
    MemoryRouter: Pass,
    Routes: Pass,
    Route: ({ element }) => element,
    Navigate: () => null,
    NavLink: ({ children, to }) => React.createElement('a', { href: to }, children),
    Link: ({ children, to }) => React.createElement('a', { href: to }, children),
    useNavigate: () => () => {},
  };
});

// [UI] The first screen is now the landing page, so check its heading and Get Started button.
test('renders the landing page with a Get Started button', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByRole('heading', { name: /track calmly/i })).toBeInTheDocument();
  const start = screen.getByRole('link', { name: /get started/i });
  expect(start).toBeInTheDocument();
  expect(start).toHaveAttribute('href', '/login');
});

// [UI] The landing page shows sourced diabetes facts.
test('renders the scrolling diabetes facts', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(screen.getAllByText(/830 million in 2022/i).length).toBeGreaterThan(0);
});

// [DOC] The sign-in page still shows its Sign In button.
test('renders the sign in page', () => {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  );
  expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
});
