import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Button from '../components/common/Button';

// Mock lucide-react Loader2
vi.mock('lucide-react', () => ({
    Loader2: () => <span data-testid="loader">Spinner</span>
}));

describe('Button Component', () => {
    it('should render button text correctly', () => {
        render(<Button>Click Me</Button>);
        expect(screen.getByText('Click Me')).toBeInTheDocument();
    });

    it('should apply variant class correctly', () => {
        const { container } = render(<Button variant="secondary">Cancel</Button>);
        expect(container.firstChild).toHaveClass('btn-secondary');
    });

    it('should trigger click events when clicked', () => {
        const handleClick = vi.fn();
        render(<Button onClick={handleClick}>Click</Button>);
        
        fireEvent.click(screen.getByText('Click'));
        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should render spinner and be disabled when loading', () => {
        render(<Button isLoading={true}>Submit</Button>);
        
        const button = screen.getByRole('button');
        expect(button).toBeDisabled();
        expect(screen.getByTestId('loader')).toBeInTheDocument();
    });
});
