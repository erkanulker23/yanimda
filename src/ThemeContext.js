import React from 'react';
import { makeTheme } from './theme';

export const ThemeContext = React.createContext(makeTheme());
export const useTheme = () => React.useContext(ThemeContext);
