import React, { createContext, useState, useMemo, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

export const ThemeContext = createContext({
    mode: 'light',
    toggleColorMode: () => {},
});

export const ThemeContextProvider = ({ children }) => {
    const storedMode = localStorage.getItem('themeMode') || 'light';
    const [mode, setMode] = useState(storedMode);

    const colorMode = useMemo(
        () => ({
            toggleColorMode: () => {
                setMode((prevMode) => {
                    const newMode = prevMode === 'light' ? 'dark' : 'light';
                    localStorage.setItem('themeMode', newMode);
                    return newMode;
                });
            },
            mode,
        }),
        [mode],
    );

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', mode);
    }, [mode]);

    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode,
                    ...(mode === 'light'
                        ? {
                              background: {
                                  default: '#f8f9fa',
                                  paper: '#ffffff',
                              },
                              text: {
                                  primary: '#333333',
                                  secondary: '#6c757d',
                              },
                          }
                        : {
                              background: {
                                  default: '#0f172a',
                                  paper: '#1e293b',
                              },
                              text: {
                                  primary: '#f1f5f9',
                                  secondary: '#94a3b8',
                              },
                              primary: {
                                  main: '#3b82f6',
                              },
                          }),
                },
                typography: {
                    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                },
            }),
        [mode],
    );

    return (
        <ThemeContext.Provider value={colorMode}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ThemeContext.Provider>
    );
};
