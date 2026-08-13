import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { darkColors } from '../../constants/Colors';
import { Layout } from '../../constants/Layout';
import { logger } from '../../utils/logger';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    logger.error('ErrorBoundary catch', { error: error.message, info: info.componentStack });
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Ocurrió un error</Text>
        <Text style={styles.message}>
          {this.state.message || 'Algo salió mal. Vuelve a intentarlo.'}
        </Text>
        <Pressable style={styles.button} onPress={this.handleReset}>
          <Text style={styles.buttonText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: darkColors.background,
    padding: Layout.spacing.xl,
  },
  title: {
    color: darkColors.text,
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
  },
  message: {
    color: darkColors.textSecondary,
    fontSize: Layout.fonts.md,
    marginTop: Layout.spacing.sm,
    textAlign: 'center',
  },
  button: {
    marginTop: Layout.spacing.xl,
    backgroundColor: darkColors.primary,
    paddingHorizontal: Layout.spacing.xl,
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.md,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
});