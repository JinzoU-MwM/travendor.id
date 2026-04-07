import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { QuickInquiryModal } from './QuickInquiryModal';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch as any;

describe('QuickInquiryModal', () => {
  const mockVendors = [
    {
      id: 'vendor-1',
      name: 'Vendor Satu',
      slug: 'vendor-satu',
      city: 'Jakarta',
      categoryName: 'Transportasi',
      rating: 4.5,
    },
    {
      id: 'vendor-2',
      name: 'Vendor Dua',
      slug: 'vendor-dua',
      city: 'Bandung',
      categoryName: 'Akomodasi',
      rating: 4.2,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not render when isOpen is false', () => {
    render(
      <QuickInquiryModal
        isOpen={false}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    expect(screen.queryByText('Buat Inquiry Cepat')).not.toBeInTheDocument();
  });

  it('should render modal when isOpen is true', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    expect(screen.getByText('Buat Inquiry Cepat')).toBeInTheDocument();
    expect(screen.getByText('Pilih Vendor')).toBeInTheDocument();
  });

  it('should display all vendors', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    expect(screen.getByText('Vendor Satu')).toBeInTheDocument();
    expect(screen.getByText('Vendor Dua')).toBeInTheDocument();
    expect(screen.getByText('Transportasi • Jakarta')).toBeInTheDocument();
    expect(screen.getByText('Akomodasi • Bandung')).toBeInTheDocument();
  });

  it('should allow vendor selection', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    const vendorCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(vendorCheckbox);

    expect(vendorCheckbox).toBeChecked();
  });

  it('should update selected vendor count', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    expect(screen.getByText('0 vendor dipilih')).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(screen.getByText('1 vendor dipilih')).toBeInTheDocument();

    fireEvent.click(checkboxes[1]);
    expect(screen.getByText('2 vendor dipilih')).toBeInTheDocument();
  });

  it('should handle form input changes', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    const dateInput = screen.getByLabelText(/tanggal perjalanan/i);
    fireEvent.change(dateInput, { target: { value: '2026-05-01' } });
    expect(dateInput).toHaveValue('2026-05-01');

    const paxInput = screen.getByLabelText(/jumlah peserta/i);
    fireEvent.change(paxInput, { target: { value: '25' } });
    expect(paxInput).toHaveValue(25);

    const budgetInput = screen.getByLabelText(/estimasi budget/i);
    fireEvent.change(budgetInput, { target: { value: '15000000' } });
    expect(budgetInput).toHaveValue(15000000);
  });

  it('should handle notes textarea', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    const notesTextarea = screen.getByPlaceholderText(/ceritakan detail perjalanan/i);
    fireEvent.change(notesTextarea, { target: { value: 'Test notes for inquiry' } });
    expect(notesTextarea).toHaveValue('Test notes for inquiry');
  });

  it('should not submit without selecting vendors', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    const submitButton = screen.getByRole('button', { name: /kirim inquiry/i });
    expect(submitButton).toBeDisabled();
  });

  it('should submit inquiry successfully', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'inquiry-1' }),
    });

    const onClose = vi.fn();
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={onClose}
        vendors={mockVendors}
      />
    );

    // Select a vendor
    const checkbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(checkbox);

    // Fill form
    fireEvent.change(screen.getByLabelText(/tanggal perjalanan/i), {
      target: { value: '2026-05-01' },
    });
    fireEvent.change(screen.getByLabelText(/jumlah peserta/i), {
      target: { value: '20' },
    });

    // Submit
    const submitButton = screen.getByRole('button', { name: /kirim inquiry/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.stringContaining('"vendorIds":["vendor-1"]'),
      });
    });
  });

  it('should handle submission error', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
    });

    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    // Select a vendor
    const checkbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(checkbox);

    // Fill required fields
    fireEvent.change(screen.getByLabelText(/tanggal perjalanan/i), {
      target: { value: '2026-05-01' },
    });

    // Submit
    const submitButton = screen.getByRole('button', { name: /kirim inquiry/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Gagal - Coba Lagi')).toBeInTheDocument();
    });
  });

  it('should display vendor ratings', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
      />
    );

    expect(screen.getByText('★ 4.5')).toBeInTheDocument();
    expect(screen.getByText('★ 4.2')).toBeInTheDocument();
  });

  it('should initialize with initial data', () => {
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={() => {}}
        vendors={mockVendors}
        initialData={{
          travelDate: '2026-06-01',
          pax: 30,
          budget: 20000000,
          notes: 'Initial notes',
        }}
      />
    );

    const dateInput = screen.getByLabelText(/tanggal perjalanan/i);
    expect(dateInput).toHaveValue('2026-06-01');

    const paxInput = screen.getByLabelText(/jumlah peserta/i);
    expect(paxInput).toHaveValue(30);

    const budgetInput = screen.getByLabelText(/estimasi budget/i);
    expect(budgetInput).toHaveValue(20000000);

    const notesTextarea = screen.getByPlaceholderText(/ceritakan detail perjalanan/i);
    expect(notesTextarea).toHaveValue('Initial notes');
  });

  it('should handle cancel button', () => {
    const onClose = vi.fn();
    render(
      <QuickInquiryModal
        isOpen={true}
        onClose={onClose}
        vendors={mockVendors}
      />
    );

    const cancelButton = screen.getByRole('button', { name: 'Batal' });
    fireEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });
});
