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

// [LANDING] The lower sections were removed; the hero preview remains and is labelled as example data.
test('renders the example data preview without the removed sections', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByText('Example data')).toBeInTheDocument();
  expect(screen.queryByText(/830 million in 2022/i)).not.toBeInTheDocument();
  expect(screen.queryByText('Everything you need, in one place')).not.toBeInTheDocument();
  expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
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
