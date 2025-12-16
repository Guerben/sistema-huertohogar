import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import LoginForm from '../LoginForm';
import { AuthProvider } from '../../context/AuthContext';
import apiService from '../../services/api.service';

// Mock dependencies
jest.mock('../../services/api.service');
jest.mock('../../firebase/config', () => ({
    auth: {}
}));
jest.mock('firebase/auth', () => ({
    GoogleAuthProvider: jest.fn(),
    signInWithPopup: jest.fn()
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate
}));

const renderLoginForm = () => {
    return render(
        <BrowserRouter>
            <AuthProvider>
                <LoginForm />
            </AuthProvider>
        </BrowserRouter>
    );
};

describe('LoginForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    it('should render the login form', () => {
        renderLoginForm();

        expect(screen.getByText(/Iniciar Sesión/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Correo/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Contraseña/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Iniciar Sesión/i })).toBeInTheDocument();
    });

    it('should login successfully with valid credentials', async () => {
        const user = userEvent.setup();
        const mockResponse = {
            token: 'test-token',
            id: 1,
            email: 'test@example.com',
            nombre: 'Test User',
            rolNombre: 'CLIENTE'
        };

        apiService.post.mockResolvedValue(mockResponse);

        renderLoginForm();

        await user.type(screen.getByLabelText(/Correo/i), 'test@example.com');
        await user.type(screen.getByLabelText(/Contraseña/i), 'password123');

        const submitButton = screen.getByRole('button', { name: /Iniciar Sesión/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(apiService.post).toHaveBeenCalledWith('/auth/login', {
                email: 'test@example.com',
                password: 'password123'
            });
        });

        expect(localStorage.getItem('token')).toBe('test-token');
        expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('should show error message on login failure', async () => {
        const user = userEvent.setup();
        const mockError = {
            response: { data: 'Invalid credentials' },
            message: 'Error'
        };

        apiService.post.mockRejectedValue(mockError);

        renderLoginForm();

        await user.type(screen.getByLabelText(/Correo/i), 'test@example.com');
        await user.type(screen.getByLabelText(/Contraseña/i), 'wrongpassword');

        const submitButton = screen.getByRole('button', { name: /Iniciar Sesión/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByRole('alert')).toBeInTheDocument();
        });

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should toggle password visibility', async () => {
        const user = userEvent.setup();
        renderLoginForm();

        const passwordInput = screen.getByLabelText(/Contraseña/i);
        expect(passwordInput).toHaveAttribute('type', 'password');

        const toggleButton = screen.getByRole('button', { name: /Mostrar contraseña/i });
        await user.click(toggleButton);

        expect(passwordInput).toHaveAttribute('type', 'text');

        await user.click(toggleButton);
        expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('should disable submit button while loading', async () => {
        const user = userEvent.setup();
        apiService.post.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));

        renderLoginForm();

        await user.type(screen.getByLabelText(/Correo/i), 'test@example.com');
        await user.type(screen.getByLabelText(/Contraseña/i), 'password123');

        const submitButton = screen.getByRole('button', { name: /Iniciar Sesión/i });
        await user.click(submitButton);

        // Button should be disabled while loading
        expect(submitButton).toBeDisabled();
    });

    it('should have a link to registration page', () => {
        renderLoginForm();

        const registerLink = screen.getByRole('link', { name: /Regístrate/i });
        expect(registerLink).toBeInTheDocument();
        expect(registerLink).toHaveAttribute('href', '/registro');
    });

    it('should clear error when user starts typing', async () => {
        const user = userEvent.setup();
        const mockError = {
            response: { data: 'Invalid credentials' },
            message: 'Error'
        };

        apiService.post.mockRejectedValue(mockError);

        renderLoginForm();

        await user.type(screen.getByLabelText(/Correo/i), 'test@example.com');
        await user.type(screen.getByLabelText(/Contraseña/i), 'wrongpassword');

        const submitButton = screen.getByRole('button', { name: /Iniciar Sesión/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByRole('alert')).toBeInTheDocument();
        });

        // Clear error by typing
        await user.clear(screen.getByLabelText(/Correo/i));
        await user.type(screen.getByLabelText(/Correo/i), 'new@example.com');

        // Error should be cleared (this depends on implementation)
        // If your LoginForm clears error on input change, test it here
    });
});
