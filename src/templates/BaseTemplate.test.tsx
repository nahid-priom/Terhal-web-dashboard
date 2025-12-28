import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';

import messages from '@/locales/en/common.json';

import { BaseTemplate } from './BaseTemplate';

describe('Base template', () => {
  describe('Render method', () => {
    it('should render the component with children', () => {
      render(
        <NextIntlClientProvider locale="en" messages={messages}>
          <BaseTemplate leftNav={<nav>Navigation</nav>}>
            <div>Test Content</div>
          </BaseTemplate>
        </NextIntlClientProvider>,
      );

      expect(screen.getByText('start')).toBeInTheDocument();
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should render main content area', () => {
      render(
        <NextIntlClientProvider locale="en" messages={messages}>
          <BaseTemplate leftNav={<nav>Navigation</nav>}>
            <p>Main content</p>
          </BaseTemplate>
        </NextIntlClientProvider>,
      );

      const main = screen.getByRole('main');
      expect(main).toBeInTheDocument();
      expect(main).toHaveTextContent('Main content');
    });
  });
});
