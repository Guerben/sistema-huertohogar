import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';
import apiService from '../../services/api.service';

// Mock apiService
jest.mock('../../services/api.service');

// Test component to access AuthContext
const TestComponent = ({ onAuth }) => {
    const auth = useAuth();
    React.useEffect(() => {
        onAuth(auth);
    }, [auth, onAuth]);
    return null;
};

describe('AuthContext', () => {
    beforeEach(() => {
        // Clear localStorage before each test
        localStorage.clear();
        jest.clearAllMocks();
    });

    describe('signup', () => {
        it('should register a new user successfully', async () => {
            const mockResponse = {
                token: 'test-token',
                id: 1,
                email: 'test@example.com',
                nombre: 'Test User',
                rolNombre: 'CLIENTE'
            };

            apiService.post.mockResolvedValue(mockResponse);

            let authContext;
            render(
                <AuthProvider>
                    <TestComponent onAuth={(auth) => { authContext = auth; }} />
                </AuthProvider>
            );

            await waitFor(() => {
                expect(authContext).toBeDefined();
            });

            await authContext.signup(
                'Test User',
                'test@example.com',
                'password123',
                '123456789',
                'Test Street',
                '12345678-9',
                'Región Metropolitana',
                'Santiago',
                'Chile'
            );

            expect(apiService.post).toHaveBeenCalledWith('/auth/register', {
                nombre: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                telefono: '123456789',
                direccion: 'Test Street',
                rut: '12345678-9',
                region: 'Región Metropolitana',
                comuna: 'Santiago',
                pais: 'Chile'
            });

            expect(localStorage.getItem('token')).toBe('test-token');
            expect(authContext.currentUser).toEqual({
                id: 1,
                email: 'test@example.com',
                nombre: 'Test User',
                rolNombre: 'CLIENTE'
            });
        });

        it('should handle signup errors', async () => {
            const mockError = {
                response: { data: 'Email already exists' },
                message: 'Error'
            };

            apiService.post.mockRejectedValue(mockError);

            let authContext;
            render(
                <AuthProvider>
                    <TestComponent onAuth={(auth) => { authContext = auth; }} />
                </AuthProvider>
            );

            await waitFor(() => {
                expect(authContext).toBeDefined();
            });

            await expect(
                authContext.signup(
                    'Test User',
                    'test@example.com',
                    'password123',
                    '123456789',
                    'Test Street',
                    '12345678-9',
                    'Región Metropolitana',
                    'Santiago',
                    'Chile'
                )
            ).rejects.toThrow();

            expect(authContext.error).toBeTruthy();
        });
    });

    describe('login', () => {
        it('should login user successfully', async () => {
            const mockResponse = {
                token: 'test-token',
                id: 1,
                email: 'test@example.com',
                nombre: 'Test User',
                rolNombre: 'CLIENTE'
            };

            apiService.post.mockResolvedValue(mockResponse);

            let authContext;
            render(
                <AuthProvider>
                    <TestComponent onAuth={(auth) => { authContext = auth; }} />
                </AuthProvider>
            );

            await waitFor(() => {
                expect(authContext).toBeDefined();
            });

            await authContext.login('test@example.com', 'password123');

            expect(apiService.post).toHaveBeenCalledWith('/auth/login', {
                email: 'test@example.com',
                password: 'password123'
            });

            expect(localStorage.getItem('token')).toBe('test-token');
            expect(authContext.currentUser).toEqual({
                id: 1,
                email: 'test@example.com',
                nombre: 'Test User',
                rolNombre: 'CLIENTE'
            });
        });

        it('should handle login errors', async () => {
            const mockError = {
                response: { data: 'Invalid credentials' },
                message: 'Error'
            };

            apiService.post.mockRejectedValue(mockError);

            let authContext;
            render(
                <AuthProvider>
                    <TestComponent onAuth={(auth) => { authContext = auth; }} />
                </AuthProvider>
            );

            await waitFor(() => {
                expect(authContext).toBeDefined();
            });

            await expect(
                authContext.login('test@example.com', 'wrongpassword')
            ).rejects.toThrow();

            expect(authContext.error).toBeTruthy();
        });
    });

    describe('logout', () => {
        it('should logout user and clear storage', async () => {
            localStorage.setItem('token', 'test-token');
            localStorage.setItem('user', JSON.stringify({ id: 1, email: 'test@example.com' }));

            let authContext;
            render(
                <AuthProvider>
                    <TestComponent onAuth={(auth) => { authContext = auth; }} />
                </AuthProvider>
            );

            await waitFor(() => {
                expect(authContext).toBeDefined();
            });

            authContext.logout();

            expect(localStorage.getItem('token')).toBeNull();
            expect(localStorage.getItem('user')).toBeNull();
            expect(authContext.currentUser).toBeNull();
        });
    });
});
