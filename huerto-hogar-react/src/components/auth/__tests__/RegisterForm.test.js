import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import RegisterForm from '../RegisterForm';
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

const renderRegisterForm = () => {
    return render(
        <BrowserRouter>
            <AuthProvider>
                <RegisterForm />
            </AuthProvider>
        </BrowserRouter>
    );
};

describe('RegisterForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    it('should render the registration form', () => {
        renderRegisterForm();

        expect(screen.getByText(/Crear Cuenta/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Nombre/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Apellido/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Correo electrónico/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Registrarse/i })).toBeInTheDocument();
    });

    it('should show validation errors for required fields', async () => {
        const user = userEvent.setup();
        renderRegisterForm();

        const submitButton = screen.getByRole('button', { name: /Registrarse/i });
        await user.click(submitButton);

        // Form validation should prevent submission
        expect(apiService.post).not.toHaveBeenCalled();
    });

    it('should show error when passwords do not match', async () => {
        const user = userEvent.setup();
        renderRegisterForm();

        // Fill in the form
        await user.type(screen.getByLabelText(/Nombre/i), 'John');
        await user.type(screen.getByLabelText(/Apellido/i), 'Doe');
        await user.type(screen.getByLabelText(/Correo electrónico/i), 'john@example.com');

        const passwordInputs = screen.getAllByPlaceholderText(/Contraseña/i);
        await user.type(passwordInputs[0], 'password123');
        await user.type(passwordInputs[1], 'differentpassword');

        // Fill required address fields
        await user.type(screen.getByLabelText(/Dirección/i), 'Test Street 123');

        const submitButton = screen.getByRole('button', { name: /Registrarse/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/Las contraseñas no coinciden/i)).toBeInTheDocument();
        });
    });

    it('should show error when password is too short', async () => {
        const user = userEvent.setup();
        renderRegisterForm();

        await user.type(screen.getByLabelText(/Nombre/i), 'John');
        await user.type(screen.getByLabelText(/Apellido/i), 'Doe');
        await user.type(screen.getByLabelText(/Correo electrónico/i), 'john@example.com');

        const passwordInputs = screen.getAllByPlaceholderText(/Contraseña/i);
        await user.type(passwordInputs[0], '12345');
        await user.type(passwordInputs[1], '12345');

        await user.type(screen.getByLabelText(/Dirección/i), 'Test Street 123');

        const submitButton = screen.getByRole('button', { name: /Registrarse/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/al menos 6 caracteres/i)).toBeInTheDocument();
        });
    });

    it('should submit form successfully with valid data', async () => {
        const user = userEvent.setup();
        const mockResponse = {
            token: 'test-token',
            id: 1,
            email: 'john@example.com',
            nombre: 'John Doe',
            rolNombre: 'CLIENTE'
        };

        apiService.post.mockResolvedValue(mockResponse);
        window.alert = jest.fn();

        renderRegisterForm();

        // Fill in all required fields
        await user.type(screen.getByLabelText(/Nombre/i), 'John');
        await user.type(screen.getByLabelText(/Apellido/i), 'Doe');
        await user.type(screen.getByLabelText(/Correo electrónico/i), 'john@example.com');

        const passwordInputs = screen.getAllByPlaceholderText(/Contraseña/i);
        await user.type(passwordInputs[0], 'password123');
        await user.type(passwordInputs[1], 'password123');

        await user.type(screen.getByLabelText(/Dirección/i), 'Test Street 123');

        // Select region and comuna
        const regionSelects = screen.getAllByRole('combobox');
        fireEvent.change(regionSelects[1], { target: { value: 'Región Metropolitana' } });

        await waitFor(() => {
            const comunaSelect = regionSelects[2];
            fireEvent.change(comunaSelect, { target: { value: 'Santiago' } });
        });

        const submitButton = screen.getByRole('button', { name: /Registrarse/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(apiService.post).toHaveBeenCalledWith('/auth/register', expect.objectContaining({
                nombre: 'John Doe',
                email: 'john@example.com',
                password: 'password123'
            }));
        });

        expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Registro exitoso'));
        expect(mockNavigate).toHaveBeenCalledWith('/iniciar-sesion');
    });

    it('should handle registration errors', async () => {
        const user = userEvent.setup();
        const mockError = {
            response: { data: 'Email already exists' },
            message: 'Error'
        };

        apiService.post.mockRejectedValue(mockError);

        renderRegisterForm();

        await user.type(screen.getByLabelText(/Nombre/i), 'John');
        await user.type(screen.getByLabelText(/Apellido/i), 'Doe');
        await user.type(screen.getByLabelText(/Correo electrónico/i), 'john@example.com');

        const passwordInputs = screen.getAllByPlaceholderText(/Contraseña/i);
        await user.type(passwordInputs[0], 'password123');
        await user.type(passwordInputs[1], 'password123');

        await user.type(screen.getByLabelText(/Dirección/i), 'Test Street 123');

        const regionSelects = screen.getAllByRole('combobox');
        fireEvent.change(regionSelects[1], { target: { value: 'Región Metropolitana' } });

        await waitFor(() => {
            const comunaSelect = regionSelects[2];
            fireEvent.change(comunaSelect, { target: { value: 'Santiago' } });
        });

        const submitButton = screen.getByRole('button', { name: /Registrarse/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByRole('alert')).toBeInTheDocument();
        });
    });

    it('should toggle password visibility', async () => {
        const user = userEvent.setup();
        renderRegisterForm();

        const passwordInputs = screen.getAllByPlaceholderText(/Contraseña/i);
        const passwordInput = passwordInputs[0];

        expect(passwordInput).toHaveAttribute('type', 'password');

        const toggleButtons = screen.getAllByRole('button', { name: /Mostrar contraseña/i });
        await user.click(toggleButtons[0]);

        expect(passwordInput).toHaveAttribute('type', 'text');
    });
});
