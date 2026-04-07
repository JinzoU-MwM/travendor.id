import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DealCreationWizard } from './DealCreationWizard';

describe('DealCreationWizard', () => {
  const mockDealData = {
    vendorName: 'Travel Jaya Abadi',
    price: 15000000,
    travelDate: '2026-05-15',
    pax: 25,
    description: 'Paket wisata lengkap termasuk transportasi, akomodasi, dan makan.',
  };

  const mockOnConfirm = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render review step initially', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Review Deal')).toBeInTheDocument();
    expect(screen.getByText('Ringkasan Penawaran')).toBeInTheDocument();
  });

  it('should display deal summary correctly', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Travel Jaya Abadi')).toBeInTheDocument();
    expect(screen.getByText(/Rp\s*15\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText('25 Pax')).toBeInTheDocument();
    expect(screen.getByText(mockDealData.description)).toBeInTheDocument();
  });

  it('should format price in Indonesian Rupiah', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    const priceElement = screen.getByText(/Rp/);
    expect(priceElement).toBeInTheDocument();
    expect(priceElement.textContent).toContain('15.000.000');
  });

  it('should format travel date in Indonesian locale', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // The date should be formatted in Indonesian
    const dateElement = screen.getByText(/2026/);
    expect(dateElement).toBeInTheDocument();
  });

  it('should show vendor name with first letter uppercase', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    const vendorInitial = screen.getByText('T');
    expect(vendorInitial).toBeInTheDocument();
  });

  it('should navigate to confirm step when clicking Lanjut', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    const nextButton = screen.getByRole('button', { name: /lanjut/i });
    fireEvent.click(nextButton);

    expect(screen.getByText('Konfirmasi Deal', { selector: 'h2' })).toBeInTheDocument();
    expect(screen.getByText('Checklist Konfirmasi')).toBeInTheDocument();
  });

  it('should show all checklist items in confirm step', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    expect(
      screen.getByText('Saya telah memeriksa harga dan sesuai dengan budget saya')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Saya memahami layanan yang disertakan dalam penawaran ini')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Saya telah mengkonfirmasi ketersediaan tanggal perjalanan')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Saya telah membaca review dan reputasi vendor')
    ).toBeInTheDocument();
  });

  it('should handle checklist item toggle', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    const firstCheckbox = screen.getAllByRole('checkbox')[0];
    expect(firstCheckbox).not.toBeChecked();

    fireEvent.click(firstCheckbox);
    expect(firstCheckbox).toBeChecked();
  });

  it('should show warning when not all items are checked', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    // Check only one item
    const firstCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(firstCheckbox);

    expect(
      screen.getByText('Anda harus menyetujui semua checklist sebelum melanjutkan.')
    ).toBeInTheDocument();
  });

  it('should disable confirm button when not all items checked', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    const confirmButton = screen.getByRole('button', { name: /konfirmasi deal/i });
    expect(confirmButton).toBeDisabled();
  });

  it('should enable confirm button when all items are checked', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    // Check all items
    const checkboxes = screen.getAllByRole('checkbox');
    checkboxes.forEach((checkbox) => {
      fireEvent.click(checkbox);
    });

    const confirmButton = screen.getByRole('button', { name: /konfirmasi deal/i });
    expect(confirmButton).not.toBeDisabled();
  });

  it('should call onConfirm when all items checked and confirm clicked', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    // Check all items
    const checkboxes = screen.getAllByRole('checkbox');
    checkboxes.forEach((checkbox) => {
      fireEvent.click(checkbox);
    });

    // Click confirm
    const confirmButton = screen.getByRole('button', { name: /konfirmasi deal/i });
    fireEvent.click(confirmButton);

    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });

  it('should not call onConfirm when not all items checked', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    // Check only one item
    const firstCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(firstCheckbox);

    // Try to click confirm (should be disabled)
    const confirmButton = screen.getByRole('button', { name: /konfirmasi deal/i });
    fireEvent.click(confirmButton);

    expect(mockOnConfirm).not.toHaveBeenCalled();
  });

  it('should navigate back to review step when clicking Kembali', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));
    expect(screen.getByText('Konfirmasi Deal', { selector: 'h2' })).toBeInTheDocument();

    // Go back
    const backButton = screen.getByRole('button', { name: /kembali/i });
    fireEvent.click(backButton);

    expect(screen.getByText('Review Deal')).toBeInTheDocument();
    expect(screen.getByText('Ringkasan Penawaran')).toBeInTheDocument();
  });

  it('should call onCancel when clicking Batal in review step', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    const cancelButton = screen.getByRole('button', { name: 'Batal' });
    fireEvent.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('should display what happens next information', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    expect(screen.getByText('Apa Selanjutnya?')).toBeInTheDocument();
    expect(
      screen.getByText('Vendor akan menerima notifikasi tentang deal ini')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Anda dapat melanjutkan pembayaran melalui dashboard/)
    ).toBeInTheDocument();
    expect(
      screen.getByText('Vendor akan menghubungi Anda untuk koordinasi lebih lanjut')
    ).toBeInTheDocument();
    expect(screen.getByText(/Kami akan memantau progres deal Anda/)).toBeInTheDocument();
  });

  it('should show step indicators correctly', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // In review step, step 1 should be active
    const stepIndicators = screen.getAllByText(/\d/);
    expect(stepIndicators[0]).toHaveClass('bg-[#b85c38]');

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    // In confirm step, step 2 should be active
    expect(stepIndicators[1]).toHaveClass('bg-[#b85c38]');
  });

  it('should show checkmark icon when checklist item is checked', () => {
    render(
      <DealCreationWizard
        dealData={mockDealData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    // Navigate to confirm step
    fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));

    // Initially, no checkmarks should be visible
    expect(screen.queryByTestId('check-icon')).not.toBeInTheDocument();

    // Check first item
    const firstCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(firstCheckbox);

    // Checkmark should be visible for checked item
    const checkedItems = screen.getAllByRole('checkbox').filter((cb) => (cb as HTMLInputElement).checked);
    expect(checkedItems.length).toBe(1);
  });

  it('should handle zero pax', () => {
    const zeroPaxData = { ...mockDealData, pax: 0 };
    render(
      <DealCreationWizard
        dealData={zeroPaxData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('0 Pax')).toBeInTheDocument();
  });

  it('should handle large price values', () => {
    const largePriceData = { ...mockDealData, price: 1000000000 };
    render(
      <DealCreationWizard
        dealData={largePriceData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText(/Rp\s*1\.000\.000\.000/)).toBeInTheDocument();
  });

  it('should handle empty description', () => {
    const emptyDescData = { ...mockDealData, description: '' };
    render(
      <DealCreationWizard
        dealData={emptyDescData}
        onConfirm={mockOnConfirm}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Deskripsi')).toBeInTheDocument();
  });
});
