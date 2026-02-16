import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Anchor, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useAuth } from '../context/AuthContext';
import { ROUTES, routePaths } from '../router/routes';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate(routePaths.dashboard());
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size={420} py={80}>
      <Paper withBorder shadow="md" radius="lg" p="xl">
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <div>
              <Title order={2}>Welcome back</Title>
              <Text c="dimmed" size="sm">
                Continue your AsyncLab journey
              </Text>
            </div>

            {error && <Text c="red">{error}</Text>}

            <TextInput
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              required
            />
            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              required
            />

            <Button type="submit" loading={loading} fullWidth>
              Sign in
            </Button>
            <Text size="sm" ta="center">
              Don&apos;t have an account?{' '}
              <Anchor component={Link} to={ROUTES.register}>
                Sign up
              </Anchor>
            </Text>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
};

export default LoginPage;
