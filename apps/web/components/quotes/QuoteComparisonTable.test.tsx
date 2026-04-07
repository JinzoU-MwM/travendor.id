import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QuoteComparisonTable } from './QuoteComparisonTable';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: any) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: any) => {
      const { whileHover, whileTap, initial, animate, exit, transition, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
    tr: ({ children, ...props }: any) => {
      const { whileHover, whileTap, initial, animate, exit, transition, onMouseEnter, onMouseLeave, ...rest } = props;
      return <tr {...rest}>{children}</tr>;
    },
    button: ({ children, ...props }: any) => {
      const { whileHover, whileTap, ...rest } = props;
      return <button {...rest}>{children}</button>;
    },
  },
}));

describe('QuoteComparisonTable', () => {
  const mockVendors = [
    {
      id: 'vendor-1',
      name: 'CV. Maju Jaya',
      city: 'Bandung',
      categoryName: 'Transportasi',
      rating: 4.5,
    },
    {
      id: 'vendor-2',
      name: 'PT. Travel Berkah',
      city: 'Jakarta',
      categoryName: 'Akomodasi',
      rating: 4.8,
    },
    {
      id: 'vendor-3',
      name: 'UD. Wisata Indah',
      city: 'Surabaya',
      categoryName: 'Tour Guide',
      rating: 4.2,
    },
  ];

  const mockQuotes = [
    {
      id: 'quote-1',
      vendorId: 'vendor-1',
      vendor: mockVendors[0],
      price: 15000000,
      description: 'Bus AC 40 seat + Guide profesional',
      validUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now
      responseTime: 2, // 2 hours
      createdAt: new Date().toISOString(),
    },
    {
      id: 'quote-2',
      vendorId: 'vendor-2',
      vendor: mockVendors[1],
      price: 12500000, // Best value
      description: 'Hotel bintang 4 + sarapan',
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      responseTime: 1, // 1 hour
      createdAt: new Date().toISOString(),
    },
    {
      id: 'quote-3',
      vendorId: 'vendor-3',
      vendor: mockVendors[2],
      price: 18000000,
      description: 'Paket lengkap transport dan guide',
      validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
      responseTime: 48, // 48 hours
      createdAt: new Date().toISOString(),
    },
  ];

  describe('Rendering', () => {
    it('should render empty state when no quotes provided', () => {
      render(<QuoteComparisonTable quotes={[]} />);

      expect(screen.getByText(/belum ada penawaran/i)).toBeInTheDocument();
      expect(
        screen.getByText(/vendor belum mengirim penawaran/i)
      ).toBeInTheDocument();
    });

    it('should render comparison table with quotes', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      // Check if all vendor names are rendered
      expect(screen.getByText('CV. Maju Jaya')).toBeInTheDocument();
      expect(screen.getByText('PT. Travel Berkah')).toBeInTheDocument();
      expect(screen.getByText('UD. Wisata Indah')).toBeInTheDocument();

      // Check if table headers are present
      expect(screen.getByText('Vendor')).toBeInTheDocument();
      expect(screen.getAllByText(/harga/i)).toHaveLength(2); // Header + Legend
      expect(screen.getByText('Rating')).toBeInTheDocument();
      expect(screen.getByText('Waktu Respons')).toBeInTheDocument();
      expect(screen.getByText('Deskripsi')).toBeInTheDocument();
      expect(screen.getByText('Aksi')).toBeInTheDocument();
    });

    it('should display prices in Indonesian Rupiah format', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      // Indonesian locale includes "Rp" prefix and uses period as thousand separator
      expect(screen.getByText(/Rp.*15\.000\.000/)).toBeInTheDocument();
      expect(screen.getByText(/Rp.*12\.500\.000/)).toBeInTheDocument();
      expect(screen.getByText(/Rp.*18\.000\.000/)).toBeInTheDocument();
    });

    it('should display vendor ratings', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(screen.getByText('4.5')).toBeInTheDocument();
      expect(screen.getByText('4.8')).toBeInTheDocument();
      expect(screen.getByText('4.2')).toBeInTheDocument();
    });

    it('should display vendor categories and cities', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(screen.getByText(/Transportasi • Bandung/i)).toBeInTheDocument();
      expect(screen.getByText(/Akomodasi • Jakarta/i)).toBeInTheDocument();
      expect(screen.getByText(/Tour Guide • Surabaya/i)).toBeInTheDocument();
    });

    it('should display quote descriptions', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(
        screen.getByText(/Bus AC 40 seat/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Guide profesional/i)).toBeInTheDocument();
      expect(screen.getByText(/Hotel bintang 4/i)).toBeInTheDocument();
      expect(screen.getByText(/sarapan/i)).toBeInTheDocument();
      expect(screen.getByText(/Paket lengkap transport/i)).toBeInTheDocument();
    });

    it('should display validity period correctly', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(screen.getByText(/5 Hari Lagi/i)).toBeInTheDocument();
      expect(screen.getByText(/7 Hari Lagi/i)).toBeInTheDocument();
      expect(screen.getByText(/3 Hari Lagi/i)).toBeInTheDocument();
    });
  });

  describe('Smart Badges', () => {
    it('should highlight best value quote with badge', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      // Best value is quote-2 with lowest price (Rp12.500.000)
      // "Terbaik" appears in both legend and badge, so we use getAllByText
      expect(screen.getAllByText(/Terbaik/i)).toHaveLength(2);
    });

    it('should highlight top rated quote with badge', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      // Top rated is vendor-2 with rating 4.8
      // "Top" appears only in the badge
      expect(screen.getByText(/Top/i)).toBeInTheDocument();
    });

    it('should show both badges on same quote if it has both lowest price and highest rating', () => {
      const quotesWithSingleBest = [
        {
          ...mockQuotes[1],
          vendor: { ...mockQuotes[1].vendor, rating: 5.0 },
        },
      ];

      render(<QuoteComparisonTable quotes={quotesWithSingleBest} />);

      expect(screen.getAllByText(/Terbaik/i)).toHaveLength(2);
      expect(screen.getByText(/Top/i)).toBeInTheDocument();
    });
  });

  describe('Response Time Formatting', () => {
    it('should format response time in minutes for less than 1 hour', () => {
      const quotesWithFastResponse = [
        {
          ...mockQuotes[0],
          responseTime: 0.5, // 30 minutes
        },
      ];

      render(<QuoteComparisonTable quotes={quotesWithFastResponse} />);

      expect(screen.getByText(/30 menit/i)).toBeInTheDocument();
    });

    it('should format response time in hours for less than 24 hours', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(screen.getByText(/2 jam/i)).toBeInTheDocument();
      expect(screen.getByText(/1 jam/i)).toBeInTheDocument();
    });

    it('should format response time in days for more than 24 hours', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(screen.getByText(/2 hari/i)).toBeInTheDocument();
    });

    it('should display dash for missing response time', () => {
      const quotesWithoutResponseTime = [
        {
          ...mockQuotes[0],
          responseTime: undefined,
        },
      ];

      render(<QuoteComparisonTable quotes={quotesWithoutResponseTime} />);

      expect(screen.getByText(/-/i)).toBeInTheDocument();
    });
  });

  describe('Quote Selection', () => {
    it('should call onSelectQuote when clicking select button', () => {
      const handleSelectQuote = vi.fn();

      render(
        <QuoteComparisonTable
          quotes={mockQuotes}
          onSelectQuote={handleSelectQuote}
        />
      );

      const selectButtons = screen.getAllByText(/Pilih/i);
      fireEvent.click(selectButtons[0]);

      expect(handleSelectQuote).toHaveBeenCalledWith('quote-1');
    });

    it('should call onSelectQuote when clicking quote row', () => {
      const handleSelectQuote = vi.fn();

      render(
        <QuoteComparisonTable
          quotes={mockQuotes}
          onSelectQuote={handleSelectQuote}
        />
      );

      const vendorRow = screen.getByText('CV. Maju Jaya').closest('tr');
      fireEvent.click(vendorRow!);

      expect(handleSelectQuote).toHaveBeenCalledWith('quote-1');
    });

    it('should display selected quote with check mark', () => {
      render(
        <QuoteComparisonTable
          quotes={mockQuotes}
          selectedQuoteId="quote-1"
        />
      );

      expect(screen.getByText(/Dipilih/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Dipilih/i })).toBeInTheDocument();
    });

    it('should show different button text for unselected quotes', () => {
      render(
        <QuoteComparisonTable
          quotes={mockQuotes}
          selectedQuoteId="quote-2"
        />
      );

      const selectButtons = screen.getAllByText(/Pilih/i);
      expect(selectButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Validity Status', () => {
    it('should show urgent status for quotes expiring today', () => {
      const quotesExpiringToday = [
        {
          ...mockQuotes[0],
          validUntil: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // 12 hours from now
        },
      ];

      render(<QuoteComparisonTable quotes={quotesExpiringToday} />);

      // The exact text depends on hours remaining
      expect(screen.getByText(/Hari Lagi/i)).toBeInTheDocument();
    });

    it('should show warning status for quotes expiring in 3 days or less', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(screen.getByText(/3 Hari Lagi/i)).toBeInTheDocument();
    });

    it('should show expired status for expired quotes', () => {
      const expiredQuotes = [
        {
          ...mockQuotes[0],
          validUntil: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        },
      ];

      render(<QuoteComparisonTable quotes={expiredQuotes} />);

      expect(screen.getByText(/Kedaluwarsa/i)).toBeInTheDocument();
    });

    it('should reduce opacity of expired quote rows', () => {
      const expiredQuotes = [
        {
          ...mockQuotes[0],
          validUntil: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
      ];

      const { container } = render(
        <QuoteComparisonTable quotes={expiredQuotes} />
      );

      const expiredRow = container.querySelector('.opacity-50');
      expect(expiredRow).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should render table with proper semantic structure', () => {
      const { container } = render(
        <QuoteComparisonTable quotes={mockQuotes} />
      );

      const table = container.querySelector('table');
      expect(table).toBeInTheDocument();

      const thead = container.querySelector('thead');
      expect(thead).toBeInTheDocument();

      const tbody = container.querySelector('tbody');
      expect(tbody).toBeInTheDocument();
    });

    it('should have clickable buttons with proper labels', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      const selectButtons = screen.getAllByText(/Pilih/i);
      expect(selectButtons.length).toBeGreaterThan(0);
      expect(selectButtons[0]).toBeInTheDocument();
    });

    it('should display legend for badges', () => {
      render(<QuoteComparisonTable quotes={mockQuotes} />);

      expect(screen.getByText(/Harga Terbaik/i)).toBeInTheDocument();
      expect(screen.getByText(/Rating Tertinggi/i)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle quotes without vendor ratings', () => {
      const quotesWithoutRatings = [
        {
          ...mockQuotes[0],
          vendor: { ...mockQuotes[0].vendor, rating: undefined },
        },
      ];

      render(<QuoteComparisonTable quotes={quotesWithoutRatings} />);

      expect(screen.getByText(/N\/A/i)).toBeInTheDocument();
    });

    it('should handle empty description', () => {
      const quotesWithEmptyDescription = [
        {
          ...mockQuotes[0],
          description: '',
        },
      ];

      render(<QuoteComparisonTable quotes={quotesWithEmptyDescription} />);

      // Should still render without errors
      expect(screen.getByText('CV. Maju Jaya')).toBeInTheDocument();
    });

    it('should handle very long descriptions with truncation', () => {
      const longDescription =
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' +
        'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ' +
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco.';

      const quotesWithLongDescription = [
        {
          ...mockQuotes[0],
          description: longDescription,
        },
      ];

      render(<QuoteComparisonTable quotes={quotesWithLongDescription} />);

      const descriptionElement = screen.getByText(/Lorem ipsum/i);
      expect(descriptionElement).toHaveClass('line-clamp-2');
    });

    it('should handle quotes with same price (tie for best value)', () => {
      const quotesWithSamePrice = [
        {
          ...mockQuotes[0],
          price: 15000000,
        },
        {
          ...mockQuotes[1],
          price: 15000000,
        },
      ];

      render(<QuoteComparisonTable quotes={quotesWithSamePrice} />);

      // Should still show best value badge (first one wins)
      expect(screen.getAllByText(/Terbaik/i)).toHaveLength(2);
    });
  });

  describe('Custom ClassName', () => {
    it('should apply custom className to container', () => {
      const { container } = render(
        <QuoteComparisonTable quotes={mockQuotes} className="custom-class" />
      );

      const wrapper = container.querySelector('.custom-class');
      expect(wrapper).toBeInTheDocument();
    });
  });

  describe('Interactive States', () => {
    it('should handle hover state on quote rows', () => {
      const { container } = render(
        <QuoteComparisonTable quotes={mockQuotes} />
      );

      const row = screen.getByText('CV. Maju Jaya').closest('tr');
      expect(row).toBeInTheDocument();

      // Hover simulation
      fireEvent.mouseEnter(row!);
      // Should update internal state without errors
    });

    it('should prevent button click propagation from row click', () => {
      const handleSelectQuote = vi.fn();

      render(
        <QuoteComparisonTable
          quotes={mockQuotes}
          onSelectQuote={handleSelectQuote}
        />
      );

      const selectButton = screen.getAllByText(/Pilih/i)[0];
      const clickEvent = new MouseEvent('click', { bubbles: true });

      // Stop propagation on button click
      fireEvent.click(selectButton);

      expect(handleSelectQuote).toHaveBeenCalledTimes(1);
    });
  });

  describe('Visual Design', () => {
    it('should use glassmorphism styling', () => {
      const { container } = render(
        <QuoteComparisonTable quotes={[]} />
      );

      const glassElement = container.querySelector('.glass');
      expect(glassElement).toBeTruthy();
    });

    it('should apply proper rounded corners', () => {
      const { container } = render(
        <QuoteComparisonTable quotes={[]} />
      );

      const glassElement = container.querySelector('.glass');
      expect(glassElement?.className).toContain('rounded');
    });
  });
});
