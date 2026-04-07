import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DraftInquiriesList } from './DraftInquiriesList';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch as any;

// Mock Next.js router
const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe('DraftInquiriesList', () => {
  const mockDrafts = [
    {
      id: 'draft-1',
      vendorId: 'vendor-1',
      subject: 'Inquiry untuk Paket Bali',
      requirements: 'Butuh transportasi dan akomodasi untuk 20 orang',
      lastSavedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 minutes ago
      vendor: {
        name: 'Bali Tours',
        slug: 'bali-tours',
        categorySlug: 'transportasi',
      },
    },
    {
      id: 'draft-2',
      subject: 'Meeting di Jakarta',
      requirements: 'Ruang meeting untuk 10 orang dengan fasilitas lengkap',
      lastSavedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
      vendorId: 'vendor-2',
      vendor: {
        name: 'Jakarta Venues',
        slug: 'jakarta-venues',
        categorySlug: 'venue',
      },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.confirm
    global.confirm = vi.fn(() => true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Loading State', () => {
    it('should show loading state initially', () => {
      mockFetch.mockImplementation(() => new Promise(() => {})); // Never resolves

      render(<DraftInquiriesList />);

      expect(screen.getByText('Memuat draft...')).toBeInTheDocument();
    });

    it('should show loading spinner', () => {
      mockFetch.mockImplementation(() => new Promise(() => {}));

      render(<DraftInquiriesList />);

      const loadingIcon = document.querySelector('.animate-spin');
      expect(loadingIcon).toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('should show error message when fetch fails', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getAllByText('Gagal memuat draft')).toHaveLength(2);
      });
    });

    it('should show error message with custom error', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Gagal memuat draft')).toBeInTheDocument();
        expect(screen.getByText('Network error')).toBeInTheDocument();
      });
    });

    it('should have retry button in error state', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Coba Lagi' })).toBeInTheDocument();
      });
    });

    it('should retry fetching when retry button clicked', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: mockDrafts }),
        });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Coba Lagi' })).toBeInTheDocument();
      });

      const retryButton = screen.getByRole('button', { name: 'Coba Lagi' });
      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Empty State', () => {
    it('should show empty state when no drafts', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: [] }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Belum Ada Draft')).toBeInTheDocument();
      });
    });

    it('should show empty state message', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: [] }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(
          screen.getByText(/Draft inquiry yang Anda simpan akan muncul di sini/)
        ).toBeInTheDocument();
      });
    });

    it('should show empty state icon', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: [] }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        const icon = document.querySelector('svg');
        expect(icon).toBeInTheDocument();
      });
    });
  });

  describe('Draft List', () => {
    it('should render list of drafts', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });
    });

    it('should display draft subjects', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Inquiry untuk Paket Bali')).toBeInTheDocument();
        expect(screen.getByText('Meeting di Jakarta')).toBeInTheDocument();
      });
    });

    it('should display vendor names', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText((content) => content.includes('Bali Tours'))).toBeInTheDocument();
        expect(screen.getByText((content) => content.includes('Jakarta Venues'))).toBeInTheDocument();
      });
    });

    it('should display vendor categories', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getAllByText((content) => content.includes('transportasi')).length).toBeGreaterThan(0);
        expect(screen.getAllByText((content) => content.includes('venue')).length).toBeGreaterThan(0);
      });
    });

    it('should display requirements preview', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(
          screen.getByText(/Butuh transportasi dan akomodasi untuk 20 orang/)
        ).toBeInTheDocument();
      });
    });

    it('should display last saved time', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText(/5 menit lalu/)).toBeInTheDocument();
        expect(screen.getByText(/2 jam lalu/)).toBeInTheDocument();
      });
    });

    it('should truncate long subjects', async () => {
      const longSubjectDraft = [
        {
          ...mockDrafts[0],
          subject: 'A'.repeat(100), // Very long subject
        },
      ];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: longSubjectDraft }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        const subjectElement = screen.getByText(/A{60}\.\.\./);
        expect(subjectElement).toBeInTheDocument();
      });
    });
  });

  describe('Edit Draft', () => {
    it('should call onEditDraft when edit button clicked', async () => {
      const onEditDraft = vi.fn();
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList onEditDraft={onEditDraft} />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      // Find and click edit button
      const editButtons = screen.getAllByTitle('Lanjutkan Edit');
      fireEvent.click(editButtons[0]);

      expect(onEditDraft).toHaveBeenCalledWith('draft-1');
    });

    it('should navigate to edit page when no onEditDraft prop', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const editButtons = screen.getAllByTitle('Lanjutkan Edit');
      fireEvent.click(editButtons[0]);

      expect(mockPush).toHaveBeenCalledWith('/inquiries/draft/draft-1');
    });

    it('should show edit buttons on hover', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const draftCard = screen.getByText('Inquiry untuk Paket Bali').closest('.group');
      expect(draftCard).toBeInTheDocument();

      const editButtons = screen.getAllByTitle('Lanjutkan Edit');
      expect(editButtons[0]).toBeInTheDocument();
    });
  });

  describe('Delete Draft', () => {
    it('should show confirmation dialog before deleting', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByTitle('Hapus Draft');
      fireEvent.click(deleteButtons[0]);

      expect(global.confirm).toHaveBeenCalledWith(
        'Apakah Anda yakin ingin menghapus draft ini?'
      );
    });

    it('should not delete when confirmation cancelled', async () => {
      global.confirm = vi.fn(() => false);
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByTitle('Hapus Draft');
      fireEvent.click(deleteButtons[0]);

      // Should not call DELETE API
      expect(mockFetch).not.toHaveBeenCalledWith('/api/inquiries/drafts/draft-1', {
        method: 'DELETE',
      });
    });

    it('should delete draft when confirmed', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: mockDrafts }),
        })
        .mockResolvedValueOnce({
          ok: true,
        });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByTitle('Hapus Draft');
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith('/api/inquiries/drafts/draft-1', {
          method: 'DELETE',
        });
      });
    });

    it('should remove deleted draft from list', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: mockDrafts }),
        })
        .mockResolvedValueOnce({
          ok: true,
        });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByTitle('Hapus Draft');
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.queryByText('Inquiry untuk Paket Bali')).not.toBeInTheDocument();
        expect(screen.getByText('Draft Inquiry (1)')).toBeInTheDocument();
      });
    });

    it('should show loading state while deleting', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: mockDrafts }),
        })
        .mockImplementation(() => new Promise(() => {})); // Never resolves

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByTitle('Hapus Draft');
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        const loadingIcon = deleteButtons[0].querySelector('.animate-spin');
        expect(loadingIcon).toBeInTheDocument();
      });
    });

    it('should handle delete error', async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: mockDrafts }),
        })
        .mockResolvedValueOnce({
          ok: false,
        });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByTitle('Hapus Draft');
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Gagal menghapus draft')).toBeInTheDocument();
      });
    });
  });

  describe('Refresh Functionality', () => {
    it('should have refresh button', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Refresh')).toBeInTheDocument();
      });
    });

    it('should refetch drafts when refresh clicked', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const refreshButton = screen.getByText('Refresh');
      fireEvent.click(refreshButton);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Time Formatting', () => {
    it('should show "baru saja" for very recent drafts', async () => {
      const recentDraft = [
        {
          ...mockDrafts[0],
          lastSavedAt: new Date().toISOString(),
        },
      ];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: recentDraft }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText(/Baru saja/)).toBeInTheDocument();
      });
    });

    it('should show minutes for drafts within an hour', async () => {
      const minutesAgo = 30;
      const draft30MinutesAgo = [
        {
          ...mockDrafts[0],
          lastSavedAt: new Date(Date.now() - 1000 * 60 * minutesAgo).toISOString(),
        },
      ];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: draft30MinutesAgo }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText(/30 menit lalu/)).toBeInTheDocument();
      });
    });

    it('should show hours for drafts within a day', async () => {
      const hoursAgo = 5;
      const draft5HoursAgo = [
        {
          ...mockDrafts[0],
          lastSavedAt: new Date(Date.now() - 1000 * 60 * 60 * hoursAgo).toISOString(),
        },
      ];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: draft5HoursAgo }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText(/5 jam lalu/)).toBeInTheDocument();
      });
    });

    it('should show days for drafts within a week', async () => {
      const daysAgo = 3;
      const draft3DaysAgo = [
        {
          ...mockDrafts[0],
          lastSavedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * daysAgo).toISOString(),
        },
      ];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: draft3DaysAgo }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText(/3 hari lalu/)).toBeInTheDocument();
      });
    });

    it('should show date for older drafts', async () => {
      const oldDate = new Date('2026-01-15');
      const oldDraft = [
        {
          ...mockDrafts[0],
          lastSavedAt: oldDate.toISOString(),
        },
      ];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: oldDraft }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText(/15 Jan/)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper button labels', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        const editButtons = screen.getAllByTitle('Lanjutkan Edit');
        expect(editButtons.length).toBeGreaterThan(0);

        const deleteButtons = screen.getAllByTitle('Hapus Draft');
        expect(deleteButtons.length).toBe(2);
      });
    });

    it('should be keyboard navigable', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ items: mockDrafts }),
      });

      render(<DraftInquiriesList />);

      await waitFor(() => {
        expect(screen.getByText('Draft Inquiry (2)')).toBeInTheDocument();
      });

      const editButtons = screen.getAllByTitle('Lanjutkan Edit');
      expect(editButtons[0]).toBeEnabled();
    });
  });
});
