
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import PriceSearchUI from './PriceSearchUI';

describe('PriceSearchUI', () => {
  it('renders input, search button, and site badges', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    expect(screen.getByPlaceholderText(/부품 번호/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /검색/i })).toBeInTheDocument();

    // 3개의 사이트 배지가 표시되어야 함
    expect(screen.getByText(/4Star/)).toBeInTheDocument();
    expect(screen.getByText(/Win-Source/)).toBeInTheDocument();
    expect(screen.getByText(/Vyrian/)).toBeInTheDocument();
  });

  it('all badges are active by default', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    const badges = screen.getAllByRole('button', { pressed: true });
    // 3개 사이트 배지
    const activeBadges = badges.filter((b) => b.classList.contains('site-badge--active'));
    expect(activeBadges).toHaveLength(3);
  });

  it('toggles badge off and on when clicked', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    const fourStarBadge = screen.getByText(/4Star/);
    expect(fourStarBadge).toHaveClass('site-badge--active');

    fireEvent.click(fourStarBadge);
    expect(fourStarBadge).toHaveClass('site-badge--inactive');

    fireEvent.click(fourStarBadge);
    expect(fourStarBadge).toHaveClass('site-badge--active');
  });

  it('disables the search button when input is empty', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    const button = screen.getByRole('button', { name: /검색/i });
    expect(button).toBeDisabled();
  });

  it('disables the search button when no sites are selected', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    // 모든 배지 끄기
    const badges = screen.getAllByRole('button').filter((b) => b.classList.contains('site-badge'));
    badges.forEach((badge) => fireEvent.click(badge));

    const input = screen.getByPlaceholderText(/부품 번호/i);
    fireEvent.change(input, { target: { value: 'STM32' } });

    const button = screen.getByRole('button', { name: /검색/i });
    expect(button).toBeDisabled();
  });

  it('calls onSearch with the input value and enabled sites when the form is submitted', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    const input = screen.getByPlaceholderText(/부품 번호/i);
    const button = screen.getByRole('button', { name: /검색/i });

    fireEvent.change(input, { target: { value: 'STM32' } });
    expect(button).not.toBeDisabled();

    fireEvent.click(button);

    expect(mockOnSearch).toHaveBeenCalledWith(
      'STM32',
      expect.arrayContaining(['4Star', 'Win-Source', 'Vyrian'])
    );
  });

  it('calls onSearch with only enabled sites after toggling some off', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    // Win-Source를 끄기
    fireEvent.click(screen.getByText(/Win-Source/));

    const input = screen.getByPlaceholderText(/부품 번호/i);
    fireEvent.change(input, { target: { value: 'LM358' } });
    fireEvent.click(screen.getByRole('button', { name: /검색/i }));

    const calledSites = mockOnSearch.mock.calls[0][1] as string[];
    expect(calledSites).toContain('4Star');
    expect(calledSites).toContain('Vyrian');
    expect(calledSites).not.toContain('Win-Source');
  });

  it('does not call onSearch when input is whitespace only', () => {
    const mockOnSearch = vi.fn();
    render(<PriceSearchUI onSearch={mockOnSearch} />);

    const input = screen.getByPlaceholderText(/부품 번호/i);
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.submit(input.closest('form')!);

    expect(mockOnSearch).not.toHaveBeenCalled();
  });
});
